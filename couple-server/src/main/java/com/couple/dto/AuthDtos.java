package com.couple.dto;

import jakarta.validation.constraints.NotBlank;

/** 认证相关请求/响应对象 */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "用户名不能为空") String username,
            @NotBlank(message = "密码不能为空") String password) {
    }

    public record RefreshRequest(
            @NotBlank(message = "refreshToken 不能为空") String refreshToken) {
    }

    /** accessToken/refreshToken 一起返回；有效期单位为秒 */
    public record TokenResponse(
            String accessToken,
            long accessTokenExpiresIn,
            String refreshToken,
            long refreshTokenExpiresIn) {
    }

    public record UserResponse(
            Long id,
            String username,
            String displayName,
            String avatarUrl,
            String role) {
    }
}
