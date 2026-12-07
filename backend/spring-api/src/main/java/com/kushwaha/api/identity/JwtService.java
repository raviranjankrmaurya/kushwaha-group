package com.kushwaha.api.identity;

import com.kushwaha.api.config.AppProperties;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

/**
 * Issues and verifies HS256 access tokens. The refresh token is a separate opaque
 * value handled by {@link TokenService}; it never appears in a JWT.
 */
@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final int MIN_SECRET_BYTES = 32;

    private final AppProperties properties;
    private final JwtEncoder encoder;
    private final NimbusJwtDecoder decoder;

    public JwtService(AppProperties properties) {
        this.properties = properties;
        SecretKey key = resolveKey(properties.getSecurity().getJwtSecret());
        this.encoder = new NimbusJwtEncoder(new com.nimbusds.jose.jwk.source.ImmutableSecret<>(key));
        this.decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    private static SecretKey resolveKey(String configured) {
        byte[] bytes;
        if (configured == null || configured.isBlank()) {
            bytes = new byte[MIN_SECRET_BYTES];
            new SecureRandom().nextBytes(bytes);
            log.warn("JWT_SECRET is not set. Generated an ephemeral signing key: access tokens "
                    + "will be rejected after a restart and across instances. Set JWT_SECRET in production.");
        } else {
            try {
                bytes = Base64.getDecoder().decode(configured);
            } catch (IllegalArgumentException ex) {
                bytes = configured.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            }
            if (bytes.length < MIN_SECRET_BYTES) {
                throw new IllegalStateException(
                        "JWT_SECRET must decode to at least %d bytes for HS256 (got %d)."
                                .formatted(MIN_SECRET_BYTES, bytes.length));
            }
        }
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    public String issueAccessToken(UserEntity user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(properties.getSecurity().getAccessTokenTtl());

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(properties.getSecurity().getIssuer())
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(expiresAt)
                .claim("email", user.getEmail())
                .claim("name", user.getFullName())
                .claim("authorities", authorities(user))
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public NimbusJwtDecoder decoder() {
        return decoder;
    }

    public long accessTokenTtlSeconds() {
        return properties.getSecurity().getAccessTokenTtl().toSeconds();
    }

    /** Role and permission authorities carried by the token, e.g. ROLE_OWNER, booking:update. */
    public static List<String> authorities(UserEntity user) {
        List<String> authorities = new ArrayList<>();
        user.getRoles().forEach(role -> {
            authorities.add("ROLE_" + role.getCode());
            role.getPermissions().forEach(permission -> authorities.add(permission.getCode()));
        });
        return authorities.stream().distinct().toList();
    }
}
