package org.example.bookingservice.repository;

import org.example.bookingservice.domain.Room;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomRepository extends JpaRepository<Room, Long> {
}
