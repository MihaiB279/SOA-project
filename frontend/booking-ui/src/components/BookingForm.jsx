import { useState } from "react";

export default function BookingForm({ onBookingCreated }) {
  const [roomId, setRoomId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");

  const apiBase = "http://localhost:8080/bookings";

  const createBooking = async () => {
    try {
      const token = localStorage.getItem("jwt");
      const email = localStorage.getItem("email");
      const res = await fetch(apiBase, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "X-User-Email": email,
        },
        body: JSON.stringify({ roomId: parseInt(roomId), startTime, endTime }),
      });
      const data = await res.json();
      onBookingCreated(data);
      setMessage("Booking created!");
    } catch (err) {
      setMessage("Booking failed.");
    }
  };

  return (
    <div>
      <h2>Create Booking</h2>
      <input placeholder="Room ID" value={roomId} onChange={e => setRoomId(e.target.value)} />
      <input type="datetime-local" placeholder="Start Time" value={startTime} onChange={e => setStartTime(e.target.value)} />
      <input type="datetime-local" placeholder="End Time" value={endTime} onChange={e => setEndTime(e.target.value)} />
      <button onClick={createBooking}>Book</button>
      <div>{message}</div>
    </div>
  );
}
