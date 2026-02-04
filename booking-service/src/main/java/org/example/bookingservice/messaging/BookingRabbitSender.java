package org.example.bookingservice.messaging;

import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class BookingRabbitSender {

    @Autowired
    private AmqpTemplate amqpTemplate;

    @Value("${booking.rabbitmq.queue}")
    private String queue;

    public void sendReminder(String reminderMessage) {
        amqpTemplate.convertAndSend(queue, reminderMessage);
    }
}
