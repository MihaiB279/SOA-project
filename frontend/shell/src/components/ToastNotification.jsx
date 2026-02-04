const ToastNotification = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const getTypeInfo = (type) => {
    switch (type) {
      case "BOOKING_CREATED":
        return { icon: "✅", color: "#4caf50", bg: "linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)" };
      case "BOOKING_CONFIRMED":
        return { icon: "📅", color: "#2196f3", bg: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)" };
      case "BOOKING_REMINDER":
        return { icon: "⏰", color: "#ff9800", bg: "linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)" };
      case "BOOKING_CANCELLED":
        return { icon: "❌", color: "#f44336", bg: "linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)" };
      default:
        return { icon: "🔔", color: "#9c27b0", bg: "linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)" };
    }
  };

  const typeInfo = getTypeInfo(notification.type);

  return (
    <div
      style={{
        position: "fixed",
        top: "80px",
        right: "20px",
        zIndex: 10000,
        minWidth: "350px",
        maxWidth: "420px",
        background: typeInfo.bg,
        border: `2px solid ${typeInfo.color}`,
        borderRadius: "16px",
        boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
        padding: "20px",
        animation: "slideIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      }}
    >
      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateX(120%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
        <div style={{
          width: "48px",
          height: "48px",
          borderRadius: "12px",
          backgroundColor: typeInfo.color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          flexShrink: 0,
          boxShadow: `0 4px 12px ${typeInfo.color}40`
        }}>
          {typeInfo.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: "700",
              color: typeInfo.color,
              marginBottom: "6px",
              fontSize: "15px",
            }}
          >
            New Notification
          </div>
          <div style={{ color: "#333", fontSize: "14px", lineHeight: "1.5" }}>
            {notification.message}
          </div>
          <div style={{ color: "#888", fontSize: "12px", marginTop: "10px" }}>
            🕐 {new Date(notification.timestamp).toLocaleTimeString()}
          </div>
        </div>
        <button
          onClick={onDismiss}
          style={{
            background: "rgba(0,0,0,0.1)",
            border: "none",
            cursor: "pointer",
            fontSize: "16px",
            color: "#666",
            padding: "6px 10px",
            borderRadius: "8px",
            lineHeight: "1",
            transition: "all 0.2s"
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = "rgba(0,0,0,0.2)"}
          onMouseOut={(e) => e.target.style.backgroundColor = "rgba(0,0,0,0.1)"}
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;
