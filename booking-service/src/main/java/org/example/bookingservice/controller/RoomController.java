package org.example.bookingservice.controller;

import org.example.bookingservice.domain.Booking;
import org.example.bookingservice.domain.Room;
import org.example.bookingservice.dto.RoomDto;
import org.example.bookingservice.repository.BookingRepository;
import org.example.bookingservice.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/rooms")
public class RoomController {

    private final RoomService service;
    private final BookingRepository bookingRepository;

    @Autowired
    public RoomController(RoomService service, BookingRepository bookingRepository) {
        this.service = service;
        this.bookingRepository = bookingRepository;
    }

    @PostMapping
    public RoomDto create(@RequestBody RoomDto dto) {
        Room room = service.create(dto.name(), dto.capacity());
        return new RoomDto(room.getId(), room.getName(), room.getCapacity());
    }

    @GetMapping
    public List<RoomDto> list() {
        return service.findAll().stream()
                .map(r -> new RoomDto(r.getId(), r.getName(), r.getCapacity()))
                .toList();
    }

    @GetMapping("/{roomId}/availability")
    public Map<String, Object> checkAvailability(
            @PathVariable Long roomId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        
        List<Booking> conflictingBookings = bookingRepository.findConflictingBookings(roomId, start, end);
        boolean available = conflictingBookings.isEmpty();
        
        return Map.of(
            "available", available,
            "roomId", roomId,
            "requestedStart", start.toString(),
            "requestedEnd", end.toString(),
            "conflictingBookings", conflictingBookings.size()
        );
    }
}
