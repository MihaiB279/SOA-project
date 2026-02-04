export default function Header({ userEmail, onNavigate, onLogout, unreadCount = 0 }) {
  const handleLogout = () => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("email");
    if (onLogout) onLogout();
  };

  const navButtonStyle = (isActive) => ({
    padding: "10px 20px",
    cursor: "pointer",
    backgroundColor: "rgba(255,255,255,0.15)",
    border: "none",
    borderRadius: "8px",
    color: "white",
    fontWeight: "600",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.2s ease",
    position: "relative"
  });

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "60px",
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        color: "white",
        display: "flex",
        alignItems: "center",
        padding: "0 1.5rem",
        justifyContent: "space-between",
        zIndex: 1000,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <span style={{ 
          fontWeight: "bold", 
          fontSize: "1.2rem", 
          display: "flex", 
          alignItems: "center", 
          gap: "10px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text"
        }}>
          <span style={{ WebkitTextFillColor: "initial" }}>📚</span> 
          Study Room
        </span>
        
        <nav style={{ display: "flex", gap: "10px" }}>
          <button 
            onClick={() => onNavigate("booking")} 
            style={navButtonStyle(false)}
            onMouseOver={(e) => e.target.style.backgroundColor = "rgba(255,255,255,0.25)"}
            onMouseOut={(e) => e.target.style.backgroundColor = "rgba(255,255,255,0.15)"}
          >
            📅 Bookings
          </button>
          <button 
            onClick={() => onNavigate("notifications")}
            style={{
              ...navButtonStyle(false),
              position: "relative"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "rgba(255,255,255,0.25)"}
            onMouseOut={(e) => e.target.style.backgroundColor = "rgba(255,255,255,0.15)"}
          >
            🔔 Notifications
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  background: "linear-gradient(135deg, #f44336 0%, #e91e63 100%)",
                  color: "white",
                  borderRadius: "50%",
                  minWidth: "22px",
                  height: "22px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 5px",
                  boxShadow: "0 2px 8px rgba(244,67,54,0.5)",
                  animation: "bounce 0.5s ease"
                }}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "10px",
          backgroundColor: "rgba(255,255,255,0.1)",
          padding: "8px 16px",
          borderRadius: "20px"
        }}>
          <span style={{ fontSize: "18px" }}>👤</span>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>{userEmail}</span>
        </div>
        <button 
          onClick={handleLogout}
          style={{ 
            padding: "10px 20px", 
            cursor: "pointer",
            background: "linear-gradient(135deg, #f44336 0%, #e91e63 100%)",
            border: "none",
            borderRadius: "8px",
            color: "white",
            fontWeight: "600",
            fontSize: "14px",
            transition: "all 0.2s ease"
          }}
          onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
          onMouseOut={(e) => e.target.style.transform = "scale(1)"}
        >
          Logout
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
      `}</style>
    </header>
  );
}
