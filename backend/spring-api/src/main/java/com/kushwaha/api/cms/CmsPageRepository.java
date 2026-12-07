package com.kushwaha.api.cms;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CmsPageRepository extends JpaRepository<CmsPageEntity, UUID> {

    long countByStatusAndDeletedAtIsNull(String status);

    long countByDeletedAtIsNull();
}
