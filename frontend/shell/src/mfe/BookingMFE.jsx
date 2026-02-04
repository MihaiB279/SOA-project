import { useState, useEffect } from "react";

const API_BASE = "http://localhost:80";

export default function BookingMFE({ userEmail }) {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("jwt");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "X-User-Email": userEmail,
  };

  // Fetch rooms and bookings on mount
  useEffect(() => {
    fetchRooms();
    fetchBookings();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${API_BASE}/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await fetch(`${API_BASE}/bookings`, { headers });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    }
  };

  const createRoom = async () => {
    try {
      const res = await fetch(`${API_BASE}/rooms`, {
        method: "POST",
        headers,
        body: JSON.stringify({ name: `Study Room ${rooms.length + 1}`, capacity: 4 }),
      });
      if (res.ok) {
        fetchRooms();
        setMessage("Room created!");
      }
    } catch (err) {
      setMessage("Failed to create room");
    }
  };

  const createBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          roomId: parseInt(roomId),
          startTime,
          endTime,
        }),
      });

      if (res.ok) {
        setMessage("✅ Booking created! Check notifications for confirmation.");
        fetchBookings();
        setRoomId("");
        setStartTime("");
        setEndTime("");
      } else {
        setMessage("❌ Booking failed");
      }
    } catch (err) {
      setMessage("❌ Booking failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "1.5rem",
    marginBottom: "1.5rem",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
  };

  const inputStyle = {
    padding: "12px 16px",
    borderRadius: "8px",
    border: "2px solid #e0e0e0",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "6px",
    color: "#555",
    fontWeight: "600",
    fontSize: "13px"
  };

  return (
    <div style={{ padding: "1.5rem", maxWidth: "900px", margin: "0 auto" }}>
      <h1 style={{ color: "#1a1a2e", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "32px" }}>📅</span> Study Room Booking
      </h1>

      {/* Available Rooms */}
      <div style={cardStyle}>
        <h3 style={{ color: "#1565c0", marginTop: 0, display: "flex", alignItems: "center", gap: "8px" }}>
          <span>🏫</span> Available Rooms
        </h3>
        {rooms.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
            <div style={{ fontSize: "48px", marginBottom: "10px" }}>🏠</div>
            <p>No rooms yet. Create your first room!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" }}>
            {rooms.map((room) => (
              <div key={room.id} style={{ 
                padding: "16px", 
                backgroundColor: "#f8f9fa", 
                borderRadius: "12px", 
                border: "2px solid #e3f2fd",
                transition: "transform 0.2s, box-shadow 0.2s"
              }}>
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>🚪</div>
                <strong style={{ color: "#1565c0", fontSize: "16px" }}>Room #{room.id}</strong>
                <div style={{ color: "#555", fontSize: "14px", marginTop: "4px" }}>{room.name}</div>
                <div style={{ color: "#888", fontSize: "12px", marginTop: "4px" }}>👥 Capacity: {room.capacity}</div>
              </div>
            ))}
          </div>
        )}
        <button
          onClick={createRoom}
          style={{ 
            marginTop: "1rem", 
            padding: "10px 20px", 
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", 
            color: "white", 
            border: "none", 
            borderRadius: "8px", 
            cursor: "pointer",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <span>➕</span> Add Room
        </button>
      </div>

      {/* Create Booking Form */}
      <div style={cardStyle}>
        <h3 style={{ color: "#2e7d32", marginTop: 0, display: "flex", alignItems: "center", gap: "8px" }}>
          <span>✏️</span> Create New Booking
        </h3>
        <form onSubmit={createBooking}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Select Room</label>
            <select 
              value={roomId} 
              onChange={(e) => setRoomId(e.target.value)} 
              required 
              style={{ ...inputStyle, width: "100%", maxWidth: "400px", cursor: "pointer" }}
            >
              <option value="">Choose a room...</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  Room #{room.id} - {room.name}
                </option>
              ))}
              </select>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", marginBottom: "1.5rem" }}>
            <div style={{ flex: "1", minWidth: "200px" }}>
              <label style={labelStyle}>Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ flex: "1", minWidth: "200px" }}>
              <label style={labelStyle}>End Time</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px 24px",
              background: loading ? "#ccc" : "linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              fontWeight: "600",
              fontSize: "15px",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            {loading ? "⏳ Creating..." : "📅 Book Room"}
          </button>
        </form>
        {message && (
          <div style={{ 
            marginTop: "1rem", 
            padding: "12px 16px", 
            backgroundColor: message.includes("✅") ? "#e8f5e9" : "#ffebee", 
            borderRadius: "8px", 
            color: message.includes("✅") ? "#2e7d32" : "#c62828",
            fontWeight: "500"
          }}>
            {message}
          </div>
        )}
      </div>

      {/* My Bookings */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h3 style={{ color: "#e65100", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
            <span>📋</span> My Bookings
          </h3>
          <button 
            onClick={fetchBookings} 
            style={{ 
              padding: "8px 16px", 
              cursor: "pointer", 
              backgroundColor: "#f5f5f5", 
              border: "none", 
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: "500"
            }}
          >
            🔄 Refresh
          </button>
        </div>
        {bookings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
            <div style={{ fontSize: "48px", marginBottom: "10px" }}>📭</div>
            <p>No bookings yet. Create your first booking above!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {bookings.map((b) => (
              <div
                key={b.id}
                style={{
                  padding: "16px",
                  backgroundColor: b.status === "ACTIVE" ? "#f1f8e9" : "#fff3e0",
                  borderRadius: "12px",
                  borderLeft: `4px solid ${b.status === "ACTIVE" ? "#4caf50" : "#ff9800"}`,
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto",
                  gap: "16px",
                  alignItems: "center"
                }}
              >
                <div style={{ 
                  width: "50px", 
                  height: "50px", 
                  backgroundColor: b.status === "ACTIVE" ? "#4caf50" : "#ff9800", 
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "20px"
                }}>
                  🚪
                </div>
                <div>
                  <strong style={{ color: "#1565c0", fontSize: "16px" }}>Room #{b.roomId}</strong>
                  <div style={{ color: "#555", fontSize: "13px", marginTop: "4px" }}>
                    📅 {new Date(b.startTime).toLocaleString()} → {new Date(b.endTime).toLocaleString()}
                  </div>
                </div>
                <div style={{ 
                  padding: "6px 12px",
                  backgroundColor: b.status === "ACTIVE" ? "#4caf50" : "#ff9800",
                  color: "white",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600"
                }}>
                  {b.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
