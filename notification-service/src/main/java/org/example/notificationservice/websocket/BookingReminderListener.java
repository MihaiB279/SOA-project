package org.example.notificationservice.websocket;

import org.example.notificationservice.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class BookingReminderListener {

    @Autowired
    private NotificationService notificationService;

    @RabbitListener(queues = "booking-reminders")
    public void receiveReminder(String messageJson) {
        notificationService.createNotificationFromEvent(
                messageJson,
                "Reminder for your booking!"
        );
    }
}
