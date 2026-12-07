package com.kushwaha.api.machinery;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "machines")
@Getter
@Setter
@NoArgsConstructor
public class MachineEntity {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, unique = true, length = 60)
    private String code;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 20)
    private String division;

    @Column(name = "machine_type_id")
    private UUID machineTypeId;

    @Column(length = 80)
    private String brand;

    @Column(length = 80)
    private String model;

    @Column(precision = 6, scale = 2)
    private BigDecimal horsepower;

    @Column(columnDefinition = "text")
    private String description;

    @Column(name = "technical_specs", columnDefinition = "text")
    private String technicalSpecs;

    @Column(nullable = false, length = 16)
    private String availability = "AVAILABLE";

    @Column(nullable = false)
    private boolean featured = false;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "booking_enabled", nullable = false)
    private boolean bookingEnabled = true;

    @Column(name = "primary_image_id")
    private UUID primaryImageId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @OneToMany(mappedBy = "machine", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("validFrom DESC")
    private List<MachineRateEntity> rates = new ArrayList<>();

    /** The newest active rate, or null when the owner has not set one yet. */
    public MachineRateEntity currentRate() {
        return rates.stream()
                .filter(rate -> rate.isActive() && rate.getValidTo() == null)
                .findFirst()
                .orElse(null);
    }
}
