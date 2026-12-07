package com.kushwaha.api.audit;

import com.kushwaha.api.common.PageResponse;
import java.time.Instant;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/audit-logs")
public class AuditController {

    private final AuditLogRepository repository;

    public AuditController(AuditLogRepository repository) {
        this.repository = repository;
    }

    public record AuditLogDto(Long id, String actorEmail, String action, String entityType,
                              String entityId, String summary, Instant createdAt) {
    }

    @GetMapping
    @PreAuthorize("hasAuthority('audit:read')")
    public PageResponse<AuditLogDto> list(@PageableDefault(size = 50) Pageable pageable) {
        return PageResponse.from(repository.findAllByOrderByCreatedAtDesc(pageable),
                entry -> new AuditLogDto(entry.getId(), entry.getActorEmail(), entry.getAction(),
                        entry.getEntityType(), entry.getEntityId(), entry.getSummary(), entry.getCreatedAt()));
    }
}
