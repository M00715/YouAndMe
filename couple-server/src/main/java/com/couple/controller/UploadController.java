package com.couple.controller;

import com.couple.dto.UploadDtos;
import com.couple.service.UploadService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/** 分片上传接口（全部需要 accessToken） */
@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private final UploadService uploadService;

    public UploadController(UploadService uploadService) {
        this.uploadService = uploadService;
    }

    /**
     * 第一步：声明上传（fileName/fileSize/totalChunks/md5）
     * - 秒传：服务端已有同 MD5 文件 → instant=true 直接返回 url
     * - 断点续传：复用未完成会话，返回已上传分片列表
     */
    @PostMapping("/init")
    public UploadDtos.InitResponse init(Authentication auth,
                                        @Valid @RequestBody UploadDtos.InitRequest request) {
        return uploadService.init(auth.getName(), request);
    }

    /** 第二步：逐片上传（每片一个 multipart file，index 从 0 开始） */
    @PostMapping("/{uploadId}/chunk")
    public Map<String, Object> chunk(Authentication auth,
                                     @PathVariable String uploadId,
                                     @RequestParam("index") int index,
                                     @RequestParam("file") MultipartFile file) {
        uploadService.saveChunk(auth.getName(), uploadId, index, file);
        return Map.of("ok", true);
    }

    /** 查询会话状态：已上传哪些分片（断点续传用） */
    @GetMapping("/{uploadId}")
    public UploadDtos.StatusResponse status(Authentication auth,
                                            @PathVariable String uploadId) {
        return uploadService.status(auth.getName(), uploadId);
    }

    /** 第三步：合并分片 → MD5 校验 → 入库 */
    @PostMapping("/{uploadId}/complete")
    public UploadDtos.CompleteResponse complete(Authentication auth,
                                                @PathVariable String uploadId) {
        return uploadService.complete(auth.getName(), uploadId);
    }
}
