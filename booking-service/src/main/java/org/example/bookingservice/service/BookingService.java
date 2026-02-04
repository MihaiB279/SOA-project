package org.example.bookingservice.service;

import org.example.bookingservice.domain.Booking;
import org.example.bookingservice.messaging.BookingEventPublisher;
import org.example.bookingservice.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class BookingService {

    private final BookingRepository repository;

    @Autowired
    private BookingEventPublisher eventPublisher;

    @Autowired
    public BookingService(BookingRepository repository, BookingEventPublisher eventPublisher) {
        this.repository = repository;
        this.eventPublisher = eventPublisher;
    }

    public Booking createBooking(
            Long roomId,
            String userEmail,
            LocalDateTime start,
            LocalDateTime end) {

        Booking booking = repository.save(
                new Booking(roomId, userEmail, start, end)
        );

        // Publish both Kafka and RabbitMQ events
        eventPublisher.publishBookingEvents(booking);

        return booking;
    }
}
