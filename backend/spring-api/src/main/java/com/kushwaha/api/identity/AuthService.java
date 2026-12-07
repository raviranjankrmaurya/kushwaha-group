package com.kushwaha.api.identity;

import com.kushwaha.api.audit.AuditService;
import com.kushwaha.api.common.ApiException;
import com.kushwaha.api.identity.dto.AuthDtos.AuthUserDto;
import com.kushwaha.api.identity.dto.AuthDtos.LoginResponse;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final LoginAuditRepository loginAuditRepository;
    private final TokenService tokenService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final LoginThrottle throttle;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository,
                       LoginAuditRepository loginAuditRepository,
                       TokenService tokenService,
                       JwtService jwtService,
                       PasswordEncoder passwordEncoder,
                       LoginThrottle throttle,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.loginAuditRepository = loginAuditRepository;
        this.tokenService = tokenService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.throttle = throttle;
        this.auditService = auditService;
    }

    public record AuthResult(LoginResponse response, TokenService.IssuedToken refreshToken) {
    }

    @Transactional
    public AuthResult login(String email, String password, String ipAddress, String userAgent) {
        String normalisedEmail = email == null ? "" : email.trim().toLowerCase();
        String throttleKey = normalisedEmail + "|" + (ipAddress == null ? "-" : ipAddress);

        if (throttle.isBlocked(throttleKey)) {
            recordLogin(null, normalisedEmail, false, "throttled", ipAddress, userAgent);
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "too-many-attempts",
                    "Too many failed sign-in attempts. Try again in a few minutes.");
        }

        UserEntity user = userRepository.findActiveByEmail(normalisedEmail).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throttle.recordFailure(throttleKey);
            recordLogin(user == null ? null : user.getId(), normalisedEmail, false, "bad-credentials",
                    ipAddress, userAgent);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "invalid-credentials",
                    "Email or password is incorrect.");
        }
        if (!user.isActive()) {
            recordLogin(user.getId(), normalisedEmail, false, "disabled", ipAddress, userAgent);
            throw new ApiException(HttpStatus.FORBIDDEN, "account-disabled", "This account is disabled.");
        }

        throttle.clear(throttleKey);
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        recordLogin(user.getId(), normalisedEmail, true, null, ipAddress, userAgent);

        TokenService.IssuedToken refresh = tokenService.issue(user, userAgent, ipAddress);
        log.info("User {} signed in", normalisedEmail);
        return new AuthResult(buildResponse(user, jwtService.issueAccessToken(user)), refresh);
    }

    @Transactional
    public AuthResult refresh(String presentedToken, String ipAddress, String userAgent) {
        TokenService.Rotation rotation = tokenService.rotate(presentedToken, userAgent, ipAddress);
        UserEntity user = rotation.user();
        return new AuthResult(buildResponse(user, jwtService.issueAccessToken(user)), rotation.token());
    }

    @Transactional
    public void logout(String presentedToken) {
        tokenService.revoke(presentedToken);
    }

    @Transactional(readOnly = true)
    public AuthUserDto currentUser(UUID userId) {
        UserEntity user = userRepository.findActiveById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "unknown-user",
                        "This account no longer exists."));
        return toDto(user);
    }

    public LoginResponse buildResponse(UserEntity user, String accessToken) {
        return new LoginResponse(accessToken, "Bearer", jwtService.accessTokenTtlSeconds(), toDto(user));
    }

    public AuthUserDto toDto(UserEntity user) {
        List<String> roles = user.getRoles().stream().map(RoleEntity::getCode).sorted().toList();
        List<String> permissions = user.getRoles().stream()
                .flatMap(role -> role.getPermissions().stream())
                .map(PermissionEntity::getCode)
                .distinct()
                .sorted()
                .toList();
        return new AuthUserDto(user.getId(), user.getEmail(), user.getFullName(), roles, permissions);
    }

    private void recordLogin(UUID userId, String email, boolean success, String reason,
                             String ipAddress, String userAgent) {
        LoginAuditEntity entry = new LoginAuditEntity();
        entry.setUserId(userId);
        entry.setEmail(email);
        entry.setSuccess(success);
        entry.setReason(reason);
        entry.setIpAddress(ipAddress);
        entry.setUserAgent(userAgent == null ? null : userAgent.substring(0, Math.min(userAgent.length(), 255)));
        entry.setCreatedAt(Instant.now());
        loginAuditRepository.save(entry);

        if (success) {
            auditService.record("auth.login", "user", userId == null ? null : userId.toString(),
                    "Successful sign-in");
        }
    }
}
