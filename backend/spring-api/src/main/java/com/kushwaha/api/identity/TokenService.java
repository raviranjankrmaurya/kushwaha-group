package com.kushwaha.api.identity;

import com.kushwaha.api.common.ApiException;
import com.kushwaha.api.config.AppProperties;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Opaque refresh tokens: random value to the client, SHA-256 hash in the database. */
@Service
public class TokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepository repository;
    private final AppProperties properties;

    public TokenService(RefreshTokenRepository repository, AppProperties properties) {
        this.repository = repository;
        this.properties = properties;
    }

    public record IssuedToken(String value, Instant expiresAt) {
    }

    @Transactional
    public IssuedToken issue(UserEntity user, String userAgent, String ipAddress) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String value = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshTokenEntity token = new RefreshTokenEntity();
        token.setUser(user);
        token.setTokenHash(hash(value));
        token.setIssuedAt(Instant.now());
        token.setExpiresAt(Instant.now().plus(properties.getSecurity().getRefreshTokenTtl()));
        token.setUserAgent(truncate(userAgent, 255));
        token.setIpAddress(truncate(ipAddress, 64));
        repository.save(token);

        return new IssuedToken(value, token.getExpiresAt());
    }

    /**
     * Validates and rotates a refresh token. The presented token is revoked and a new
     * one is issued, so a stolen token cannot be replayed after the legitimate client
     * has refreshed.
     */
    @Transactional
    public Rotation rotate(String presented, String userAgent, String ipAddress) {
        RefreshTokenEntity token = repository.findByTokenHash(hash(presented))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "invalid-refresh-token",
                        "Your session is no longer valid. Please sign in again."));

        Instant now = Instant.now();
        if (!token.isUsable(now)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "invalid-refresh-token",
                    "Your session has expired. Please sign in again.");
        }

        UserEntity user = token.getUser();
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "account-disabled",
                    "This account is disabled.");
        }

        token.setRevokedAt(now);
        repository.save(token);

        IssuedToken next = issue(user, userAgent, ipAddress);
        return new Rotation(user, next);
    }

    @Transactional
    public void revoke(String presented) {
        if (presented == null || presented.isBlank()) {
            return;
        }
        repository.findByTokenHash(hash(presented)).ifPresent(token -> {
            token.setRevokedAt(Instant.now());
            repository.save(token);
        });
    }

    public record Rotation(UserEntity user, IssuedToken token) {
    }

    static String hash(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is required but unavailable", ex);
        }
    }

    private static String truncate(String value, int max) {
        if (value == null) {
            return null;
        }
        return value.length() <= max ? value : value.substring(0, max);
    }
}
