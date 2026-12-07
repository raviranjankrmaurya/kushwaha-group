package com.kushwaha.api.bookings;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public final class BookingDtos {

    private BookingDtos() {
    }

    public record CreateBookingRequest(
            @NotBlank(message = "Your name is required")
            @Size(max = 160, message = "Name is too long")
            String customerName,

            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "^(\\+91[\\s-]?)?[6-9][0-9]{9}$|^0?[6-9][0-9]{9}$",
                    message = "Enter a valid 10-digit Indian mobile number")
            String phone,

            @Size(max = 120) String village,
            @Pattern(regexp = "AGRO|MACHINERY|ENGINEERING|TRADE|INFRA",
                    message = "Choose a division") String serviceCategory,
            @Size(max = 160) String machineOrService,
            LocalDate preferredDate,
            @Size(max = 120) String landArea,
            @Size(max = 200) String serviceLocation,
            @Size(max = 1000) String instructions,

            @AssertTrue(message = "Please accept the contact consent")
            boolean consent) {
    }

    public record BookingSummary(
            UUID id,
            String reference,
            String customerName,
            String phone,
            String village,
            String serviceCategory,
            String machineOrService,
            LocalDate preferredDate,
            String landArea,
            String serviceLocation,
            String instructions,
            String status,
            Instant createdAt) {
    }

    public record BookingDetail(BookingSummary booking, java.util.List<StatusChange> history) {
    }

    public record StatusChange(String fromStatus, String toStatus, String note, Instant changedAt,
                               String changedBy) {
    }

    public record UpdateStatusRequest(
            @NotBlank(message = "Status is required")
            @Pattern(regexp = "PENDING|CONFIRMED|ASSIGNED|IN_PROGRESS|COMPLETED|REJECTED|CANCELLED",
                    message = "Unknown booking status")
            String status,
            @Size(max = 500) String note) {
    }
}
