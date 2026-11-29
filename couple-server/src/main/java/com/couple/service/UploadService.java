package com.couple.service;

import com.couple.common.PathSafety;
import com.couple.config.AppProperties;
import com.couple.dto.UploadDtos;
import com.couple.entity.Photo;
import com.couple.entity.UploadSession;
import com.couple.repository.PhotoRepository;
import com.couple.repository.UploadSessionRepository;
import com.couple.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.BufferedOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 分片上传服务（生产级）：
 * - init：秒传（同 MD5 已存在直接返回 URL）+ 断点续传（复用未完成会话）
 * - chunk：单片落盘 storage/tmp/{uploadId}/{index}.part
 * - complete：按序合并 → 流式计算 MD5 校验 → 入库 → 清理临时分片
 * - 定时清理超过 TTL 的僵尸会话
 * 文件无大小上限：分片合并全程流式，内存占用恒定。
 */
@Service
public class UploadService {

    private final PhotoRepository photoRepository;
    private final UploadSessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final AppProperties props;
    private final ObjectMapper objectMapper;
    private final Path storageRoot;

    public UploadService(PhotoRepository photoRepository,
                         UploadSessionRepository sessionRepository,
                         UserRepository userRepository,
                         AppProperties props,
                         ObjectMapper objectMapper,
                         Path storageRoot) {
        this.photoRepository = photoRepository;
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.props = props;
        this.objectMapper = objectMapper;
        this.storageRoot = storageRoot;
    }

    public UploadDtos.InitResponse init(String username, UploadDtos.InitRequest req) {
        Long userId = requireUserId(username);
        String md5 = req.md5().toLowerCase();

        // 秒传：同 MD5 文件已存在
        var existing = photoRepository.findByMd5(md5);
        if (existing.isPresent()) {
            return new UploadDtos.InitResponse(null, true, "/files/" + md5, List.of());
        }

        // 断点续传：同一用户同一 MD5 的未完成会话直接复用
        var session = sessionRepository.findByUserIdAndMd5AndStatus(userId, md5, UploadSession.STATUS_UPLOADING);
        if (session.isPresent()) {
            UploadSession s = session.get();
            s.setUpdatedAt(LocalDateTime.now());
            sessionRepository.save(s);
            return new UploadDtos.InitResponse(s.getId(), false, null, readChunks(s));
        }

        // 文件类型白名单（按扩展名判定）
        String mimeType = resolveMimeType(req.fileName());

        UploadSession s = new UploadSession();
        s.setId(UUID.randomUUID().toString());
        s.setUserId(userId);
        s.setMd5(md5);
        s.setOriginalName(sanitizeFileName(req.fileName()));
        s.setTotalSize(req.fileSize());
        s.setTotalChunks(req.totalChunks());
        s.setUploadedChunks("[]");
        s.setStatus(UploadSession.STATUS_UPLOADING);
        sessionRepository.save(s);
        try {
            Files.createDirectories(tmpDir(s.getId()));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "无法创建临时目录");
        }
        return new UploadDtos.InitResponse(s.getId(), false, null, List.of());
    }

    public void saveChunk(String username, String uploadId, int index, MultipartFile file) {
        UploadSession s = ownedSession(username, uploadId);
        if (index < 0 || index >= s.getTotalChunks()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "分片序号越界");
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "分片内容为空");
        }
        try {
            Path chunkFile = PathSafety.resolve(tmpDir(s.getId()), index + ".part");
            file.transferTo(chunkFile);
            List<Integer> uploaded = readChunks(s);
            if (!uploaded.contains(index)) {
                uploaded.add(index);
                s.setUploadedChunks(objectMapper.writeValueAsString(uploaded));
            }
            s.setUpdatedAt(LocalDateTime.now());
            sessionRepository.save(s);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "分片保存失败");
        }
    }

    public UploadDtos.StatusResponse status(String username, String uploadId) {
        UploadSession s = ownedSession(username, uploadId);
        return new UploadDtos.StatusResponse(s.getId(), s.getStatus(), s.getTotalChunks(), readChunks(s));
    }

    public UploadDtos.CompleteResponse complete(String username, String uploadId) {
        UploadSession s = ownedSession(username, uploadId);
        List<Integer> uploaded = readChunks(s);
        if (uploaded.size() < s.getTotalChunks()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "分片未传完，还缺 "
                    + (s.getTotalChunks() - uploaded.size()) + " 片");
        }
        Path finalPath;
        try {
            finalPath = PathSafety.resolve(storageRoot,
                    s.getMd5().substring(0, 2), s.getMd5().substring(2, 4), s.getMd5());
            Files.createDirectories(finalPath.getParent());

            // 流式合并 + 同步计算 MD5 校验（防传输损坏）
            MessageDigest digest = MessageDigest.getInstance("MD5");
            Path tmp = tmpDir(s.getId());
            try (OutputStream out = new DigestOutputStream(
                    new BufferedOutputStream(Files.newOutputStream(finalPath)), digest)) {
                for (int i = 0; i < s.getTotalChunks(); i++) {
                    Files.copy(PathSafety.resolve(tmp, i + ".part"), out);
                }
            }
            String actualMd5 = HexFormat.of().formatHex(digest.digest());
            if (!actualMd5.equals(s.getMd5())) {
                Files.deleteIfExists(finalPath);
                s.setStatus(UploadSession.STATUS_FAILED);
                sessionRepository.save(s);
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "MD5 校验失败，文件可能已损坏，请重新上传");
            }

            long size = Files.size(finalPath);
            Photo photo = photoRepository.findByMd5(s.getMd5()).orElseGet(() -> {
                Photo p = new Photo();
                p.setOwnerId(s.getUserId());
                p.setMd5(s.getMd5());
                p.setStoragePath(s.getMd5().substring(0, 2) + "/" + s.getMd5().substring(2, 4) + "/" + s.getMd5());
                p.setOriginalName(s.getOriginalName());
                p.setMimeType(resolveMimeType(s.getOriginalName()));
                p.setSize(size);
                return photoRepository.save(p);
            });

            s.setStatus(UploadSession.STATUS_DONE);
            sessionRepository.save(s);
            deleteDirectoryRecursively(tmp);

            return new UploadDtos.CompleteResponse(photo.getId(), photo.getMd5(), "/files/" + photo.getMd5(), size);
        } catch (NoSuchAlgorithmException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "MD5 算法不可用");
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "分片合并失败");
        }
    }

    /** 定时清理：超过 TTL 未活动的上传会话连同临时分片一起删除 */
    @Scheduled(fixedDelay = 60 * 60 * 1000)
    @Transactional
    public void cleanupExpiredSessions() {
        LocalDateTime deadline = LocalDateTime.now().minusHours(props.getUpload().getSessionTtlHours());
        List<UploadSession> stale =
                sessionRepository.findByStatusAndUpdatedAtBefore(UploadSession.STATUS_UPLOADING, deadline);
        for (UploadSession s : stale) {
            deleteDirectoryRecursively(tmpDir(s.getId()));
            sessionRepository.delete(s);
        }
    }

    // ---------- 内部工具 ----------

    private UploadSession ownedSession(String username, String uploadId) {
        Long userId = requireUserId(username);
        return sessionRepository.findByIdAndUserId(uploadId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "上传会话不存在"));
    }

    private Long requireUserId(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "用户不存在"))
                .getId();
    }

    private Path tmpDir(String uploadId) {
        return PathSafety.resolve(storageRoot, "tmp", uploadId);
    }

    private List<Integer> readChunks(UploadSession s) {
        try {
            if (s.getUploadedChunks() == null || s.getUploadedChunks().isBlank()) {
                return new ArrayList<>();
            }
            return objectMapper.readValue(s.getUploadedChunks(),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Integer.class));
        } catch (IOException e) {
            return new ArrayList<>();
        }
    }

    private String resolveMimeType(String fileName) {
        String lower = fileName == null ? "" : fileName.toLowerCase();
        Map<String, String> mapping = Map.ofEntries(
                Map.entry("jpg", "image/jpeg"),
                Map.entry("jpeg", "image/jpeg"),
                Map.entry("png", "image/png"),
                Map.entry("webp", "image/webp"),
                Map.entry("gif", "image/gif"),
                Map.entry("mp4", "video/mp4"),
                Map.entry("webm", "video/webm"));
        int dot = lower.lastIndexOf('.');
        String ext = dot < 0 ? "" : lower.substring(dot + 1);
        String mime = mapping.get(ext);
        if (mime == null || !props.getUpload().getAllowedTypes().contains(mime)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "不支持的文件类型，允许：" + props.getUpload().getAllowedTypes());
        }
        return mime;
    }

    private String sanitizeFileName(String fileName) {
        String name = fileName.replaceAll("[/\\\\:*?\"<>|]", "_");
        return name.length() > 200 ? name.substring(name.length() - 200) : name;
    }

    private void deleteDirectoryRecursively(Path dir) {
        if (!Files.exists(dir)) {
            return;
        }
        try (var stream = Files.walk(dir)) {
            stream.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {
                }
            });
        } catch (IOException ignored) {
        }
    }
}
