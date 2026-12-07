package com.kushwaha.api.dashboard;

import com.kushwaha.api.bookings.BookingDtos.BookingSummary;
import com.kushwaha.api.bookings.BookingRepository;
import com.kushwaha.api.bookings.BookingService;
import com.kushwaha.api.cms.CmsPageRepository;
import com.kushwaha.api.machinery.MachineRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Live counters for the admin dashboard. Every number comes from the database; when
 * there is no data the API returns zero and the UI shows an empty state.
 */
@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class DashboardController {

    private final BookingRepository bookingRepository;
    private final MachineRepository machineRepository;
    private final CmsPageRepository pageRepository;

    public DashboardController(BookingRepository bookingRepository,
                               MachineRepository machineRepository,
                               CmsPageRepository pageRepository) {
        this.bookingRepository = bookingRepository;
        this.machineRepository = machineRepository;
        this.pageRepository = pageRepository;
    }

    public record DashboardSummary(
            long pendingBookings,
            long totalBookings,
            long activeMachines,
            long totalMachines,
            long publishedPages,
            long totalPages,
            List<BookingSummary> recentBookings,
            Instant generatedAt) {
    }

    @GetMapping("/summary")
    @PreAuthorize("hasAnyAuthority('booking:read','report:read')")
    public DashboardSummary summary() {
        List<BookingSummary> recent = bookingRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(BookingService::toSummary)
                .toList();

        return new DashboardSummary(
                bookingRepository.countByStatus("PENDING"),
                bookingRepository.count(),
                machineRepository.countByDeletedAtIsNullAndAvailabilityNot("INACTIVE"),
                machineRepository.count(),
                pageRepository.countByStatusAndDeletedAtIsNull("PUBLISHED"),
                pageRepository.countByDeletedAtIsNull(),
                recent,
                Instant.now());
    }
}
