package org.example.bookingservice.domain;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue
    private Long id;

    private Long roomId;
    private String userEmail;

    private LocalDateTime startTime;
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    protected Booking() {}

    public Booking(Long roomId, String userEmail,
                   LocalDateTime startTime, LocalDateTime endTime) {
        this.roomId = roomId;
        this.userEmail = userEmail;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = BookingStatus.ACTIVE;
    }

    public Long getId() { return id; }
    public Long getRoomId() { return roomId; }
    public String getUserEmail() { return userEmail; }
    public LocalDateTime getStartTime() { return startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public BookingStatus getStatus() { return status; }

    public void cancel() {
        this.status = BookingStatus.CANCELLED;
    }
}
