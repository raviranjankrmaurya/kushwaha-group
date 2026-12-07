package com.kushwaha.api.bookings;

import com.kushwaha.api.audit.AuditService;
import com.kushwaha.api.bookings.BookingDtos.BookingSummary;
import com.kushwaha.api.bookings.BookingDtos.CreateBookingRequest;
import com.kushwaha.api.bookings.BookingDtos.StatusChange;
import com.kushwaha.api.common.ApiException;
import com.kushwaha.api.common.PageResponse;
import com.kushwaha.api.common.Phones;
import com.kushwaha.api.common.References;
import com.kushwaha.api.config.AppProperties;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);

    /** Allowed transitions. Anything else is a 409, so history cannot be corrupted. */
    private static final Map<String, Set<String>> TRANSITIONS = Map.of(
            "PENDING", Set.of("CONFIRMED", "REJECTED", "CANCELLED"),
            "CONFIRMED", Set.of("ASSIGNED", "IN_PROGRESS", "CANCELLED"),
            "ASSIGNED", Set.of("IN_PROGRESS", "CANCELLED"),
            "IN_PROGRESS", Set.of("COMPLETED", "CANCELLED"),
            "COMPLETED", Set.of(),
            "REJECTED", Set.of(),
            "CANCELLED", Set.of());

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final BookingStatusHistoryRepository historyRepository;
    private final AuditService auditService;
    private final AppProperties properties;

    public BookingService(BookingRepository bookingRepository,
                          CustomerRepository customerRepository,
                          BookingStatusHistoryRepository historyRepository,
                          AuditService auditService,
                          AppProperties properties) {
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.historyRepository = historyRepository;
        this.auditService = auditService;
        this.properties = properties;
    }

    @Transactional
    public BookingSummary create(CreateBookingRequest request) {
        String phone = Phones.requireValid(request.phone(), "phone");
        String name = request.customerName().trim();

        CustomerEntity customer = customerRepository.findByPhoneAndDeletedAtIsNull(phone)
                .orElseGet(() -> {
                    CustomerEntity created = new CustomerEntity();
                    created.setName(name);
                    created.setPhone(phone);
                    created.setVillage(trimToNull(request.village()));
                    created.setCreatedAt(Instant.now());
                    created.setUpdatedAt(Instant.now());
                    return customerRepository.save(created);
                });
        if (customer.getVillage() == null && request.village() != null) {
            customer.setVillage(trimToNull(request.village()));
            customer.setUpdatedAt(Instant.now());
        }

        Instant since = Instant.now().minus(properties.getBookings().getDuplicateWindow());
        if (bookingRepository.existsDuplicate(customer.getId(), trimToNull(request.serviceCategory()),
                request.preferredDate(), since)) {
            throw ApiException.conflict("duplicate-booking",
                    "We already have this enquiry. Our team will call you to confirm.");
        }

        BookingEntity booking = new BookingEntity();
        booking.setReference(nextReference());
        booking.setCustomer(customer);
        booking.setServiceCategory(trimToNull(request.serviceCategory()));
        booking.setMachineOrService(trimToNull(request.machineOrService()));
        booking.setPreferredDate(request.preferredDate());
        booking.setLandArea(trimToNull(request.landArea()));
        booking.setServiceLocation(trimToNull(request.serviceLocation()));
        booking.setInstructions(trimToNull(request.instructions()));
        booking.setStatus("PENDING");
        booking.setSource("WEBSITE");
        booking.setCreatedAt(Instant.now());
        booking.setUpdatedAt(Instant.now());
        bookingRepository.save(booking);

        recordHistory(booking.getId(), null, "PENDING", "Enquiry submitted from the website", null);
        log.info("Booking {} created for customer {}", booking.getReference(), customer.getId());
        return toSummary(booking);
    }

    @Transactional(readOnly = true)
    public PageResponse<BookingSummary> list(String status, Pageable pageable) {
        String filter = status == null || status.isBlank() ? null : status.toUpperCase();
        return PageResponse.from(bookingRepository.findPage(filter, pageable), BookingService::toSummary);
    }

    @Transactional(readOnly = true)
    public BookingDtos.BookingDetail detail(UUID id) {
        BookingEntity booking = bookingRepository.findWithCustomerById(id)
                .orElseThrow(() -> ApiException.notFound("Booking"));
        List<StatusChange> history = historyRepository.findByBookingIdOrderByChangedAtAsc(id).stream()
                .map(entry -> new StatusChange(entry.getFromStatus(), entry.getToStatus(), entry.getNote(),
                        entry.getChangedAt(), null))
                .toList();
        return new BookingDtos.BookingDetail(toSummary(booking), history);
    }

    @Transactional
    public BookingSummary updateStatus(UUID id, String nextStatus, String note) {
        BookingEntity booking = bookingRepository.findWithCustomerById(id)
                .orElseThrow(() -> ApiException.notFound("Booking"));

        String current = booking.getStatus();
        String target = nextStatus.toUpperCase();
        if (current.equals(target)) {
            return toSummary(booking);
        }
        Set<String> allowed = TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(target)) {
            throw new ApiException(HttpStatus.CONFLICT, "invalid-transition",
                    "A booking cannot move from %s to %s.".formatted(current, target));
        }

        booking.setStatus(target);
        booking.setUpdatedAt(Instant.now());
        if (note != null && !note.isBlank()) {
            booking.setAdminNotes(note.trim());
        }
        bookingRepository.save(booking);

        UUID actorId = currentUserId();
        recordHistory(booking.getId(), current, target, trimToNull(note), actorId);
        auditService.record("booking.status", "booking", booking.getId().toString(),
                "%s → %s (%s)".formatted(current, target, booking.getReference()));

        return toSummary(booking);
    }

    private void recordHistory(UUID bookingId, String from, String to, String note, UUID actorId) {
        BookingStatusHistoryEntity entry = new BookingStatusHistoryEntity();
        entry.setBookingId(bookingId);
        entry.setFromStatus(from);
        entry.setToStatus(to);
        entry.setNote(note);
        entry.setChangedBy(actorId);
        entry.setChangedAt(Instant.now());
        historyRepository.save(entry);
    }

    private String nextReference() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String candidate = References.newBookingReference(LocalDate.now());
            if (!bookingRepository.existsByReference(candidate)) {
                return candidate;
            }
        }
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "reference-generation",
                "Could not allocate a booking reference. Please try again.");
    }

    public static BookingSummary toSummary(BookingEntity booking) {
        CustomerEntity customer = booking.getCustomer();
        return new BookingSummary(
                booking.getId(),
                booking.getReference(),
                customer.getName(),
                customer.getPhone(),
                customer.getVillage(),
                booking.getServiceCategory(),
                booking.getMachineOrService(),
                booking.getPreferredDate(),
                booking.getLandArea(),
                booking.getServiceLocation(),
                booking.getInstructions(),
                booking.getStatus(),
                booking.getCreatedAt());
    }

    private static UUID currentUserId() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof Jwt jwt) {
            try {
                return UUID.fromString(jwt.getSubject());
            } catch (IllegalArgumentException ignored) {
                return null;
            }
        }
        return null;
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
