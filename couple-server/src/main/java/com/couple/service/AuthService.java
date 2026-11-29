package com.couple.service;

import com.couple.common.JwtUtil;
import com.couple.config.AppProperties;
import com.couple.dto.AuthDtos;
import com.couple.entity.RefreshToken;
import com.couple.entity.User;
import com.couple.repository.RefreshTokenRepository;
import com.couple.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;

/**
 * 认证服务：BCrypt 校验 + 双 Token（accessToken 7 天 / refreshToken 1 个月）。
 * refreshToken 以 SHA-256 哈希落库，支持轮换（refresh 时旧令牌立即失效）与吊销（logout）。
 * 登录失败统一返回 401"用户名或密码错误"，不做用户存在性区分（防枚举）。
 */
@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AppProperties props;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       AppProperties props) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.props = props;
    }

    public AuthDtos.TokenResponse login(String username, String rawPassword) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(this::badCredentials);
        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            throw badCredentials();
        }
        return issueTokens(user);
    }

    @Transactional
    public AuthDtos.TokenResponse refresh(String refreshToken) {
        RefreshToken stored = refreshTokenRepository.findByTokenHash(sha256(refreshToken))
                .orElseThrow(this::badCredentials);
        if (stored.isRevoked() || stored.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw badCredentials();
        }
        // 轮换：旧 refreshToken 立即作废，签发新的一对
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);
        User user = userRepository.findById(stored.getUserId())
                .orElseThrow(this::badCredentials);
        return issueTokens(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.findByTokenHash(sha256(refreshToken))
                .ifPresent(rt -> {
                    rt.setRevoked(true);
                    refreshTokenRepository.save(rt);
                });
    }

    public AuthDtos.UserResponse me(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(this::badCredentials);
        return new AuthDtos.UserResponse(
                user.getId(), user.getUsername(), user.getDisplayName(), user.getAvatarUrl(), user.getRole());
    }

    private AuthDtos.TokenResponse issueTokens(User user) {
        String accessToken = jwtUtil.createAccessToken(user.getUsername(), user.getRole());
        String refreshToken = randomToken();
        RefreshToken rt = new RefreshToken();
        rt.setUserId(user.getId());
        rt.setTokenHash(sha256(refreshToken));
        rt.setExpiresAt(LocalDateTime.now().plus(props.getJwt().getRefreshTokenValidity()));
        rt.setRevoked(false);
        refreshTokenRepository.save(rt);
        return new AuthDtos.TokenResponse(
                accessToken,
                jwtUtil.getAccessTokenValiditySeconds(),
                refreshToken,
                props.getJwt().getRefreshTokenValidity().getSeconds());
    }

    private ResponseStatusException badCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "用户名或密码错误");
    }

    private String randomToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 不可用", e);
        }
    }
}
