package com.kushwaha.api.machinery;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MachineRepository extends JpaRepository<MachineEntity, UUID> {

    @EntityGraph(attributePaths = "rates")
    @Query("""
            select distinct m from MachineEntity m
            where m.deletedAt is null and m.availability <> 'INACTIVE'
            """)
    Page<MachineEntity> findPublished(Pageable pageable);

    @EntityGraph(attributePaths = "rates")
    @Query("select m from MachineEntity m where m.deletedAt is null")
    Page<MachineEntity> findAllActive(Pageable pageable);

    @EntityGraph(attributePaths = "rates")
    @Query("select m from MachineEntity m where m.id = :id and m.deletedAt is null")
    Optional<MachineEntity> findActiveById(UUID id);

    long countByDeletedAtIsNullAndAvailabilityNot(String availability);
}
