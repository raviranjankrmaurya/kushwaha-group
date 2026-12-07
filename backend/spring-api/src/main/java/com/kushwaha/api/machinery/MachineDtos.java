package com.kushwaha.api.machinery;

import java.math.BigDecimal;
import java.util.UUID;

public final class MachineDtos {

    private MachineDtos() {
    }

    /** Public representation: only what the website needs. */
    public record MachineSummary(
            UUID id,
            String name,
            String division,
            String brand,
            String model,
            BigDecimal horsepower,
            String description,
            String rentalRate,
            String rateUnit,
            Boolean operatorIncluded,
            Boolean dieselIncluded,
            String availability,
            boolean featured,
            boolean bookingEnabled,
            String imageUrl) {
    }
}
