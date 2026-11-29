package com.couple.service;

import com.couple.common.PathSafety;
import com.couple.config.AppProperties;
import com.couple.entity.Photo;
import com.couple.repository.PhotoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Pattern;

/**
 * 文件读取服务：支持 HTTP Range 请求（视频拖进度条/边下边播必需）。
 * 全程流式，任意大小文件内存占用恒定。路径来自数据库记录 + PathSafety 双重防护。
 */
@Service
public class FileService {

    private static final Pattern MD5_PATTERN = Pattern.compile("^[0-9a-fA-F]{32}$");

    private final PhotoRepository photoRepository;
    private final AppProperties props;

    public FileService(PhotoRepository photoRepository, AppProperties props) {
        this.photoRepository = photoRepository;
        this.props = props;
    }

    public void stream(String md5, HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (md5 == null || !MD5_PATTERN.matcher(md5).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "非法文件标识");
        }
        Photo photo = photoRepository.findByMd5(md5.toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "文件不存在"));

        Path root = Path.of(props.getStorage().getDir()).normalize().toAbsolutePath();
        Path path = PathSafety.resolve(root, photo.getStoragePath().split("/"));
        if (!Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "文件不存在");
        }

        long length = Files.size(path);
        response.setContentType(photo.getMimeType() == null ? "application/octet-stream" : photo.getMimeType());
        response.setHeader("Accept-Ranges", "bytes");

        String rangeHeader = request.getHeader("Range");
        if (rangeHeader == null || !rangeHeader.startsWith("bytes=")) {
            // 完整返回
            response.setStatus(HttpServletResponse.SC_OK);
            response.setContentLengthLong(length);
            copy(path, response.getOutputStream(), 0, length);
            return;
        }

        // 解析 Range: bytes=start-[end]
        String spec = rangeHeader.substring("bytes=".length());
        int dash = spec.indexOf('-');
        long start;
        long end;
        try {
            if (dash <= 0) {
                // bytes=-500 后缀语义：最后 500 字节
                start = Math.max(0, length - Long.parseLong(spec.substring(1)));
                end = length - 1;
            } else {
                start = Long.parseLong(spec.substring(0, dash));
                end = dash == spec.length() - 1 ? length - 1 : Long.parseLong(spec.substring(dash + 1));
            }
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Range 头格式错误");
        }
        if (end >= length) {
            end = length - 1;
        }
        if (start < 0 || start > end || start >= length) {
            response.setStatus(416);
            response.setHeader("Content-Range", "bytes */" + length);
            return;
        }

        response.setStatus(HttpServletResponse.SC_PARTIAL_CONTENT);
        response.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + length);
        response.setContentLengthLong(end - start + 1);
        copy(path, response.getOutputStream(), start, end - start + 1);
    }

    private void copy(Path path, OutputStream out, long skip, long count) throws IOException {
        try (InputStream in = Files.newInputStream(path)) {
            in.skipNBytes(skip);
            byte[] buffer = new byte[64 * 1024];
            long remaining = count;
            while (remaining > 0) {
                int n = in.read(buffer, 0, (int) Math.min(buffer.length, remaining));
                if (n < 0) {
                    break;
                }
                out.write(buffer, 0, n);
                remaining -= n;
            }
            out.flush();
        }
    }
}
