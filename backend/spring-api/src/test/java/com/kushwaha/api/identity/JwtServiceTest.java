package com.kushwaha.api.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.kushwaha.api.config.AppProperties;
import java.time.Duration;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

class JwtServiceTest {

    private AppProperties properties;

    @BeforeEach
    void setUp() {
        properties = new AppProperties();
        properties.getSecurity().setJwtSecret("c2VjcmV0LXNlY3JldC1zZWNyZXQtc2VjcmV0LXNlY3JldC0xMjM0");
        properties.getSecurity().setAccessTokenTtl(Duration.ofMinutes(30));
    }

    private UserEntity userWithRole() {
        PermissionEntity permission = new PermissionEntity();
        permission.setCode("booking:update");

        RoleEntity role = new RoleEntity();
        role.setCode("MANAGER");
        role.setName("Manager");
        role.setPermissions(new LinkedHashSet<>(List.of(permission)));

        UserEntity user = new UserEntity();
        user.setId(UUID.randomUUID());
        user.setEmail("owner@example.test");
        user.setFullName("Owner");
        user.setRoles(new LinkedHashSet<>(List.of(role)));
        return user;
    }

    @Test
    void issuedTokenCarriesIdentityRolesAndPermissions() {
        JwtService service = new JwtService(properties);
        UserEntity user = userWithRole();

        String token = service.issueAccessToken(user);
        Jwt decoded = service.decoder().decode(token);

        assertThat(decoded.getSubject()).isEqualTo(user.getId().toString());
        assertThat(decoded.getClaimAsString("email")).isEqualTo("owner@example.test");
        assertThat((List<String>) decoded.getClaim("authorities"))
                .containsExactlyInAnyOrder("ROLE_MANAGER", "booking:update");
        assertThat(decoded.getExpiresAt()).isAfter(decoded.getIssuedAt());
    }

    @Test
    void authoritiesAreDeduplicatedAcrossRoles() {
        UserEntity user = userWithRole();
        RoleEntity second = new RoleEntity();
        second.setCode("OWNER");
        second.setName("Owner");
        second.setPermissions(user.getRoles().iterator().next().getPermissions());
        user.getRoles().add(second);

        assertThat(JwtService.authorities(user)).containsExactlyInAnyOrder("ROLE_MANAGER", "ROLE_OWNER", "booking:update");
    }

    @Test
    void shortSecretsAreRejected() {
        properties.getSecurity().setJwtSecret("dG9vLXNob3J0");
        assertThatThrownBy(() -> new JwtService(properties))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }
}
