import { useEffect, useState, useRef } from "react";

export default function NotificationList() {
  const [notifications, setNotifications] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [realtimeMessages, setRealtimeMessages] = useState([]);
  const wsRef = useRef(null);
  
  const email = localStorage.getItem("email");
  const token = localStorage.getItem("jwt");

  // Fetch initial notifications via REST
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`http://localhost:8080/notifications/user/${email}`, {
          headers: { "Authorization": `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    if (email && token) {
      fetchNotifications();
    }
  }, [email, token]);

  // WebSocket connection for real-time notifications
  useEffect(() => {
    // Connect to WebSocket server
    const wsUrl = "ws://localhost:8083/ws/notifications";
    
    const connectWebSocket = () => {
      console.log("Connecting to WebSocket:", wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected!");
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        console.log("WebSocket message received:", event.data);
        // Add to realtime messages
        setRealtimeMessages(prev => [
          { id: Date.now(), message: event.data, timestamp: new Date().toISOString() },
          ...prev
        ]);
      };

      ws.onclose = (event) => {
        console.log("WebSocket closed:", event.code, event.reason);
        setWsConnected(false);
        // Reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setWsConnected(false);
      };
    };

    connectWebSocket();

    // Cleanup on unmount
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div>
      <h2>Notifications</h2>
      
      {/* WebSocket connection status */}
      <div style={{ 
        padding: "8px 12px", 
        marginBottom: "16px",
        borderRadius: "4px",
        backgroundColor: wsConnected ? "#d4edda" : "#f8d7da",
        color: wsConnected ? "#155724" : "#721c24"
      }}>
        {wsConnected ? "🟢 Real-time updates connected" : "🔴 Connecting to real-time updates..."}
      </div>

      {/* Real-time notifications from WebSocket */}
      {realtimeMessages.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <h3>📢 Live Updates</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {realtimeMessages.slice(0, 5).map(msg => (
              <li key={msg.id} style={{ 
                padding: "10px", 
                marginBottom: "8px", 
                backgroundColor: "#e3f2fd",
                borderRadius: "4px",
                borderLeft: "4px solid #2196f3"
              }}>
                {msg.message}
                <small style={{ display: "block", color: "#666", marginTop: "4px" }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </small>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Historical notifications from database */}
      <h3>📋 History</h3>
      {notifications.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {notifications.map(n => (
            <li key={n.id} style={{ 
              padding: "10px", 
              marginBottom: "8px", 
              backgroundColor: "#f5f5f5",
              borderRadius: "4px"
            }}>
              {n.message}
              <small style={{ display: "block", color: "#666", marginTop: "4px" }}>
                Booking ID: {n.bookingId}
              </small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
