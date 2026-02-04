package org.example.bookingservice.messaging;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class BookingKafkaProducer {

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Value("${booking.kafka.topic}")
    private String topic;

    public void sendBookingCreatedEvent(String bookingJson) {
        kafkaTemplate.send(topic, bookingJson);
    }
}
