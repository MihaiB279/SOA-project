package org.example.notificationservice.controller;

import org.example.notificationservice.domain.Notification;
import org.example.notificationservice.repository.NotificationRepository;
import org.example.notificationservice.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public List<Notification> getAllNotifications() {
        return notificationService.getAllNotifications();
    }

    @GetMapping("/user/{email}")
    public List<Notification> getNotificationsByUser(@PathVariable String email) {
        return notificationService.getNotificationsByUser(email);
    }
}
