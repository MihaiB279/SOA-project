package org.example.notificationservice.repository;

import org.example.notificationservice.domain.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository
        extends JpaRepository<Notification, Long> {
    List<Notification> findAllByUserEmail(String userEmail);
}
