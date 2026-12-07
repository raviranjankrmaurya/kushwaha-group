package com.kushwaha.api.bookings;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingStatusHistoryRepository extends JpaRepository<BookingStatusHistoryEntity, Long> {

    List<BookingStatusHistoryEntity> findByBookingIdOrderByChangedAtAsc(UUID bookingId);
}
