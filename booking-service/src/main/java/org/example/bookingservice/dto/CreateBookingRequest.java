package org.example.bookingservice.dto;

import java.time.LocalDateTime;

public record CreateBookingRequest(
        Long roomId,
        LocalDateTime startTime,
        LocalDateTime endTime
) {}
