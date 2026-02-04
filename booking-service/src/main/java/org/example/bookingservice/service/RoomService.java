package org.example.bookingservice.service;

import org.example.bookingservice.domain.Room;
import org.example.bookingservice.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository repository;

    @Autowired
    public RoomService(RoomRepository repository) {
        this.repository = repository;
    }

    public Room create(String name, int capacity) {
        return repository.save(new Room(name, capacity));
    }

    public List<Room> findAll() {
        return repository.findAll();
    }
}
