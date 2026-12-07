package com.kushwaha.api.bookings;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BookingRepository extends JpaRepository<BookingEntity, UUID> {

    @EntityGraph(attributePaths = "customer")
    @Query("select b from BookingEntity b where (:status is null or b.status = :status)")
    Page<BookingEntity> findPage(String status, Pageable pageable);

    @EntityGraph(attributePaths = "customer")
    Optional<BookingEntity> findWithCustomerById(UUID id);

    @EntityGraph(attributePaths = "customer")
    List<BookingEntity> findTop5ByOrderByCreatedAtDesc();

    long countByStatus(String status);

    @Query("""
            select count(b) > 0 from BookingEntity b
            where b.customer.id = :customerId
              and b.status = 'PENDING'
              and b.createdAt >= :since
              and (b.serviceCategory = :category or (:category is null and b.serviceCategory is null))
              and (b.preferredDate = :preferredDate or (:preferredDate is null and b.preferredDate is null))
            """)
    boolean existsDuplicate(UUID customerId, String category, LocalDate preferredDate, Instant since);

    boolean existsByReference(String reference);
}
