package org.example.bookingservice.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.example.bookingservice.domain.Booking;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BookingEventPublisher {

    @Autowired
    private BookingKafkaProducer kafkaProducer;

    @Autowired
    private BookingRabbitSender rabbitSender;

    @Autowired
    private ObjectMapper objectMapper;

    public void publishBookingEvents(Booking booking) {
        try {
            // Serialize booking to JSON
            String bookingJson = objectMapper.writeValueAsString(booking);

            // Publish to Kafka
            kafkaProducer.sendBookingCreatedEvent(bookingJson);

            // Send reminder via RabbitMQ
            rabbitSender.sendReminder(bookingJson);

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}