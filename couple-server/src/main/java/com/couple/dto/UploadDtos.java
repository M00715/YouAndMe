package com.couple.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

import java.util.List;

/** 分片上传相关请求/响应对象 */
public final class UploadDtos {

    private UploadDtos() {
    }

    public record InitRequest(
            @NotBlank(message = "文件名不能为空") String fileName,
            @Positive(message = "文件大小必须为正数") long fileSize,
            @Min(value = 1, message = "分片数至少为 1") @Max(value = 100_000, message = "分片数过大") int totalChunks,
            @NotBlank(message = "md5 不能为空")
            @Pattern(regexp = "^[0-9a-fA-F]{32}$", message = "md5 必须是 32 位十六进制") String md5) {
    }

    /** instant=true 表示秒传（服务端已有同 MD5 文件），此时 url 直接可用 */
    public record InitResponse(
            String uploadId,
            boolean instant,
            String url,
            List<Integer> uploadedChunks) {
    }

    public record StatusResponse(
            String uploadId,
            String status,
            int totalChunks,
            List<Integer> uploadedChunks) {
    }

    public record CompleteResponse(
            Long photoId,
            String md5,
            String url,
            long size) {
    }
}
