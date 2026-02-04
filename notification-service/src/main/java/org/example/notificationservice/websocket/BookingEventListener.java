package org.example.notificationservice.websocket;

import org.example.notificationservice.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class BookingEventListener {

    @Autowired
    private NotificationService notificationService;

    @KafkaListener(topics = "booking-created", groupId = "notification-group")
    public void handleBookingCreated(String bookingJson) {
        notificationService.createNotificationFromEvent(
                bookingJson,
                "Booking created successfully!"
        );
    }
}
