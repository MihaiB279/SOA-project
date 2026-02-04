import { useState, useEffect } from "react";
import BookingForm from "./components/BookingForm";
import BookingList from "./components/BookingList";

export default function App({ userEmail }) {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  
  // Fetch rooms on mount
  useEffect(() => {
    const token = localStorage.getItem("jwt");
    fetch("http://localhost:8080/rooms", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => setRooms(data))
      .catch(() => setRooms([]));
  }, []);

  const handleBookingCreated = (newBooking) => {
    setBookings(prev => [...prev, newBooking]);
  };

  return (
    <div style={{ padding: "1rem" }}>
      <h1>📅 Study Room Booking</h1>
      
      {/* Show available rooms */}
      {rooms.length > 0 && (
        <div style={{ marginBottom: "1rem", padding: "1rem", backgroundColor: "#f5f5f5", borderRadius: "4px" }}>
          <h3>Available Rooms:</h3>
          <ul>
            {rooms.map(room => (
              <li key={room.id}>Room #{room.id}: {room.name} (Capacity: {room.capacity})</li>
            ))}
          </ul>
        </div>
      )}
      
      <BookingForm onBookingCreated={handleBookingCreated} />
      <hr style={{ margin: "2rem 0" }} />
      <BookingList />
    </div>
  );
}