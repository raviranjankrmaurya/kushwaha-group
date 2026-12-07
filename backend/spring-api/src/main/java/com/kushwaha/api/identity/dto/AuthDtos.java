package com.kushwaha.api.identity.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 8, max = 200, message = "Password must be at least 8 characters")
            String password) {
    }

    public record AuthUserDto(
            UUID id,
            String email,
            String fullName,
            List<String> roles,
            List<String> permissions) {
    }

    public record LoginResponse(
            String accessToken,
            String tokenType,
            long expiresInSeconds,
            AuthUserDto user) {
    }
}
