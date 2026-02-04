package org.example.notificationservice.service;

import org.example.notificationservice.domain.Notification;
import org.example.notificationservice.faas.EmailFunctionClient;
import org.example.notificationservice.repository.NotificationRepository;
import org.example.notificationservice.websocket.NotificationWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EmailFunctionClient emailFunctionClient;

    /** Create and persist notification, broadcast via WebSocket, and trigger FaaS email */
    public Notification createNotification(String userEmail, String message, Long bookingId) {
        Notification notification = new Notification(userEmail, message, bookingId);
        Notification saved = notificationRepository.save(notification);

        // Broadcast to WebSocket clients
        NotificationWebSocketHandler.broadcast(
                "Notification for " + userEmail + ": " + message
        );

        // Invoke FaaS to send email (async, fire-and-forget)
        try {
            emailFunctionClient.sendBookingConfirmation(
                userEmail, 
                "Study Room", 
                null, 
                null, 
                bookingId
            );
        } catch (Exception e) {
            System.err.println("FaaS email invocation failed: " + e.getMessage());
        }

        return saved;
    }

    /** Parse JSON event (Kafka/RabbitMQ) and create notification */
    public Notification createNotificationFromEvent(String jsonEvent, String defaultMessage) {
        try {
            JsonNode node = objectMapper.readTree(jsonEvent);
            String userEmail = node.has("userEmail") ? node.get("userEmail").asText() : "unknown";
            Long bookingId = node.has("id") ? node.get("id").asLong() : null;

            return createNotification(userEmail, defaultMessage, bookingId);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public List<Notification> getNotificationsByUser(String userEmail) {
        return notificationRepository.findAllByUserEmail(userEmail);
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }
}
