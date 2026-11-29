package com.couple.common;

import com.couple.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * accessToken 签发与解析（JJWT 0.12 API）。
 * refreshToken 不走 JWT：随机串 + SHA-256 落库（见 AuthService），可吊销、可轮换。
 */
@Component
public class JwtUtil {

    private final SecretKey key;
    private final long accessValidityMs;

    public JwtUtil(AppProperties props) {
        String secret = props.getJwt().getSecret();
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("couple.jwt.secret 至少需要 32 字节，请在配置或环境变量 JWT_SECRET 中提供");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessValidityMs = props.getJwt().getAccessTokenValidity().toMillis();
    }

    public String createAccessToken(String username, String role) {
        Date now = new Date();
        return Jwts.builder()
                .subject(username)
                .claim("role", role)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + accessValidityMs))
                .signWith(key)
                .compact();
    }

    public long getAccessTokenValiditySeconds() {
        return accessValidityMs / 1000;
    }

    /** 无效/过期 Token 会抛 JJWT 异常，由过滤器统一兜住 */
    public String getUsername(String token) {
        return parse(token).getSubject();
    }

    private Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
