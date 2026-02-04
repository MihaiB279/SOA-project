export default function NotificationsMFE({ userEmail, notifications = [], connected = false, onClear }) {
  const getNotificationStyle = (type) => {
    const baseStyle = {
      padding: "16px",
      marginBottom: "12px",
      borderRadius: "12px",
      borderLeft: "4px solid",
      backgroundColor: "white",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      transition: "transform 0.2s"
    };

    switch (type) {
      case "BOOKING_CREATED":
        return { ...baseStyle, borderColor: "#4caf50" };
      case "BOOKING_CONFIRMED":
        return { ...baseStyle, borderColor: "#2196f3" };
      case "BOOKING_REMINDER":
        return { ...baseStyle, borderColor: "#ff9800" };
      case "BOOKING_CANCELLED":
        return { ...baseStyle, borderColor: "#f44336" };
      case "SYSTEM":
        return { ...baseStyle, borderColor: "#9e9e9e" };
      default:
        return { ...baseStyle, borderColor: "#9c27b0" };
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "BOOKING_CREATED":
        return "📅";
      case "BOOKING_CONFIRMED":
        return "✅";
      case "BOOKING_REMINDER":
        return "⏰";
      case "BOOKING_CANCELLED":
        return "❌";
      case "SYSTEM":
        return "🔔";
      default:
        return "📢";
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "BOOKING_CREATED":
        return "#4caf50";
      case "BOOKING_CONFIRMED":
        return "#2196f3";
      case "BOOKING_REMINDER":
        return "#ff9800";
      case "BOOKING_CANCELLED":
        return "#f44336";
      case "SYSTEM":
        return "#9e9e9e";
      default:
        return "#9c27b0";
    }
  };

  const formatType = (type) => {
    if (!type) return "NOTIFICATION";
    return type.replace(/_/g, " ");
  };

  const cardStyle = {
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "1.5rem",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
  };

  return (
    <div style={{ padding: "1.5rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ color: "#1a1a2e", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "32px" }}>🔔</span> Notifications
      </h1>

      <div style={cardStyle}>
        {/* Connection Status */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "14px 18px",
            marginBottom: "1.5rem",
            backgroundColor: connected ? "#e8f5e9" : "#fff3e0",
            borderRadius: "12px",
            border: `2px solid ${connected ? "#4caf50" : "#ff9800"}`
          }}
        >
          <span
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "50%",
              backgroundColor: connected ? "#4caf50" : "#ff9800",
              animation: connected ? "pulse 2s infinite" : "none",
              boxShadow: connected ? "0 0 0 4px rgba(76, 175, 80, 0.2)" : "none"
            }}
          />
          <span style={{ color: connected ? "#2e7d32" : "#e65100", fontWeight: "500" }}>
            {connected ? "🟢 Connected - Listening for real-time notifications" : "🟡 Connecting to notification server..."}
          </span>
        </div>

        {/* Actions */}
        <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            onClick={onClear}
            style={{
              padding: "10px 20px",
              background: "linear-gradient(135deg, #ff5722 0%, #e64a19 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            🗑️ Clear All
          </button>
          <span style={{ padding: "10px 16px", color: "#666", backgroundColor: "#f5f5f5", borderRadius: "20px", fontSize: "14px" }}>
            {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Notifications List */}
        <div style={{ maxHeight: "500px", overflowY: "auto" }}>
          {notifications.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#666" }}>
              <div style={{ fontSize: "64px", marginBottom: "16px" }}>📭</div>
              <h3 style={{ color: "#333", marginBottom: "8px" }}>No notifications yet</h3>
              <p style={{ margin: 0 }}>Create a booking to receive real-time notifications!</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} style={getNotificationStyle(n.type)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ 
                      fontSize: "24px",
                      width: "40px",
                      height: "40px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#f5f5f5",
                      borderRadius: "10px"
                    }}>
                      {getIcon(n.type)}
                    </span>
                    <div>
                      <span style={{ 
                        color: getTypeColor(n.type), 
                        fontWeight: "700",
                        fontSize: "14px"
                      }}>
                        {formatType(n.type)}
                      </span>
                      {!n.read && (
                        <span
                          style={{
                            marginLeft: "10px",
                            backgroundColor: "#f44336",
                            color: "white",
                            padding: "3px 10px",
                            borderRadius: "12px",
                            fontSize: "11px",
                            fontWeight: "600"
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </div>
                  </div>
                  <small style={{ color: "#888", fontSize: "12px" }}>
                    {n.timestamp ? new Date(n.timestamp).toLocaleString() : ""}
                  </small>
                </div>
                <p style={{ margin: "12px 0 0 50px", color: "#333", lineHeight: "1.5" }}>{n.message}</p>
                {n.bookingId && (
                  <small style={{ marginLeft: "50px", color: "#888", display: "block", marginTop: "8px" }}>
                    📋 Booking #{n.bookingId} {n.roomId && `• 🚪 Room #${n.roomId}`}
                  </small>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
