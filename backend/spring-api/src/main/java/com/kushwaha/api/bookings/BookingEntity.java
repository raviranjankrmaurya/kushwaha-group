package com.kushwaha.api.bookings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
public class BookingEntity {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, unique = true, length = 24)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private CustomerEntity customer;

    @Column(name = "service_category", length = 20)
    private String serviceCategory;

    @Column(name = "machine_id")
    private UUID machineId;

    @Column(name = "machine_or_service", length = 160)
    private String machineOrService;

    @Column(name = "preferred_date")
    private LocalDate preferredDate;

    @Column(name = "land_area", length = 120)
    private String landArea;

    @Column(name = "service_location", length = 200)
    private String serviceLocation;

    @Column(columnDefinition = "text")
    private String instructions;

    @Column(nullable = false, length = 16)
    private String status = "PENDING";

    @Column(nullable = false, length = 20)
    private String source = "WEBSITE";

    @Column(name = "admin_notes", columnDefinition = "text")
    private String adminNotes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
