package org.example.bookingservice.controller;

import org.example.bookingservice.domain.Booking;
import org.example.bookingservice.dto.CreateBookingRequest;
import org.example.bookingservice.service.BookingService;
import org.example.bookingservice.repository.BookingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService service;
    private final BookingRepository repository;

    public BookingController(BookingService service, BookingRepository repository) {
        this.service = service;
        this.repository = repository;
    }

    @GetMapping
    public List<Booking> getMyBookings(@RequestHeader("X-User-Email") String email) {
        return repository.findByUserEmail(email);
    }

    @PostMapping
    public Booking create(
            @RequestHeader("X-User-Email") String email,
            @RequestBody CreateBookingRequest request) {

        return service.createBooking(
                request.roomId(),
                email,
                request.startTime(),
                request.endTime());
    }
}
