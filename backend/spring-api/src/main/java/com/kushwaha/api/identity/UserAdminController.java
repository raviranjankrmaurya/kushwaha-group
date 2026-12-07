package com.kushwaha.api.identity;

import com.kushwaha.api.common.PageResponse;
import com.kushwaha.api.identity.dto.AuthDtos.AuthUserDto;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/users")
public class UserAdminController {

    private final UserRepository userRepository;
    private final AuthService authService;

    public UserAdminController(UserRepository userRepository, AuthService authService) {
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('user:read')")
    public PageResponse<AuthUserDto> list(@PageableDefault(size = 50) Pageable pageable) {
        return PageResponse.from(userRepository.findAllActive(pageable), authService::toDto);
    }
}
