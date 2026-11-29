package com.couple.controller;

import com.couple.dto.AuthDtos;
import com.couple.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 认证接口。
 * 注意：不提供注册接口——账号固定两个情侣账号，由 db/init.sql 种子写入。
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** 登录：校验密码，返回 accessToken(7天) + refreshToken(1个月) */
    @PostMapping("/login")
    public AuthDtos.TokenResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request.username(), request.password());
    }

    /** 刷新：用 refreshToken 换新的一对（旧 refreshToken 立即作废） */
    @PostMapping("/refresh")
    public AuthDtos.TokenResponse refresh(@Valid @RequestBody AuthDtos.RefreshRequest request) {
        return authService.refresh(request.refreshToken());
    }

    /** 退出：吊销 refreshToken */
    @PostMapping("/logout")
    public void logout(@Valid @RequestBody AuthDtos.RefreshRequest request) {
        authService.logout(request.refreshToken());
    }

    /** 当前登录用户信息（需 accessToken） */
    @GetMapping("/me")
    public AuthDtos.UserResponse me(Authentication authentication) {
        return authService.me(authentication.getName());
    }
}
