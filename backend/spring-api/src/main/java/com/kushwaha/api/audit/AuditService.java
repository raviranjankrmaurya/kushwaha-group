package com.kushwaha.api.audit;

import com.kushwaha.api.identity.UserEntity;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Writes the append-only audit trail. Never call this from the browser side. */
@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    private final AuditLogRepository repository;

    public AuditService(AuditLogRepository repository) {
        this.repository = repository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String action, String entityType, String entityId, String summary) {
        AuditLogEntity entry = new AuditLogEntity();
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setSummary(summary);
        entry.setCreatedAt(Instant.now());

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof Jwt jwt) {
            entry.setActorEmail(jwt.getClaimAsString("email"));
            String subject = jwt.getSubject();
            if (subject != null) {
                try {
                    entry.setActorUserId(java.util.UUID.fromString(subject));
                } catch (IllegalArgumentException ignored) {
                    // A token with a non-UUID subject cannot be attributed to a user row.
                }
            }
        } else if (authentication != null && authentication.getPrincipal() instanceof UserEntity user) {
            entry.setActorEmail(user.getEmail());
            entry.setActorUserId(user.getId());
        }

        repository.save(entry);
        log.debug("audit {} {} {}", action, entityType, entityId);
    }
}
