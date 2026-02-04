import { useEffect, useState } from "react";

export default function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const apiBase = "http://localhost:8080/bookings";
  const email = localStorage.getItem("email");
  const token = localStorage.getItem("jwt");

  useEffect(() => {
    if (!email || !token) {
      setLoading(false);
      return;
    }

    fetch(apiBase, {
      headers: { 
        "Authorization": `Bearer ${token}`,
        "X-User-Email": email
      },
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then(data => {
        setBookings(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch bookings:", err);
        setLoading(false);
      });
  }, [email, token]);

  if (loading) {
    return <div>Loading bookings...</div>;
  }

  return (
    <div>
      <h2>Your Bookings</h2>
      {bookings.length === 0 ? (
        <p>No bookings yet. Create your first booking above!</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {bookings.map(b => (
            <li key={b.id} style={{ 
              padding: "12px", 
              marginBottom: "8px", 
              backgroundColor: b.status === "ACTIVE" ? "#e8f5e9" : "#ffebee",
              borderRadius: "4px",
              borderLeft: `4px solid ${b.status === "ACTIVE" ? "#4caf50" : "#f44336"}`
            }}>
              <strong>Room {b.roomId}</strong>
              <br />
              From: {new Date(b.startTime).toLocaleString()}
              <br />
              To: {new Date(b.endTime).toLocaleString()}
              <br />
              <span style={{ 
                color: b.status === "ACTIVE" ? "#2e7d32" : "#c62828",
                fontWeight: "bold"
              }}>
                Status: {b.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
