package com.kushwaha.api.bookings;

import com.kushwaha.api.bookings.BookingDtos.BookingDetail;
import com.kushwaha.api.bookings.BookingDtos.BookingSummary;
import com.kushwaha.api.bookings.BookingDtos.CreateBookingRequest;
import com.kushwaha.api.bookings.BookingDtos.UpdateStatusRequest;
import com.kushwaha.api.common.PageResponse;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

public final class BookingControllers {

    private BookingControllers() {
    }

    @RestController
    @RequestMapping("/api/v1/public/bookings")
    public static class PublicBookingController {

        private final BookingService service;

        public PublicBookingController(BookingService service) {
            this.service = service;
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public BookingSummary create(@Valid @RequestBody CreateBookingRequest request) {
            return service.create(request);
        }
    }

    @RestController
    @RequestMapping("/api/v1/admin/bookings")
    public static class AdminBookingController {

        private final BookingService service;

        public AdminBookingController(BookingService service) {
            this.service = service;
        }

        @GetMapping
        @PreAuthorize("hasAuthority('booking:read')")
        public PageResponse<BookingSummary> list(@RequestParam(required = false) String status,
                                                 @PageableDefault(size = 20) Pageable pageable) {
            return service.list(status, pageable);
        }

        @GetMapping("/{id}")
        @PreAuthorize("hasAuthority('booking:read')")
        public BookingDetail detail(@PathVariable UUID id) {
            return service.detail(id);
        }

        @PatchMapping("/{id}/status")
        @PreAuthorize("hasAuthority('booking:update')")
        public BookingSummary updateStatus(@PathVariable UUID id,
                                           @Valid @RequestBody UpdateStatusRequest request) {
            return service.updateStatus(id, request.status(), request.note());
        }
    }
}
