import { useState } from "react";
// Micro-frontends imported as local components to share single React instance
import AuthMFE from "./mfe/AuthMFE";
import BookingMFE from "./mfe/BookingMFE";
import NotificationsMFE from "./mfe/NotificationsMFE";
import Header from "./components/Header";
import ToastNotification from "./components/ToastNotification";
import useGlobalNotifications from "./hooks/useGlobalNotifications";
import "./index.css";

function App() {
  const [userEmail, setUserEmail] = useState(null); // null = not logged in
  const [activeMFE, setActiveMFE] = useState("booking"); // default view after login

  // Global notifications hook - manages WebSocket connection app-wide
  const {
    notifications,
    unreadCount,
    connected,
    toastNotification,
    markAllRead,
    clearNotifications,
    dismissToast,
  } = useGlobalNotifications(userEmail);

  // Called by AuthMFE after successful login
  const handleLogin = (email) => {
    setUserEmail(email);
  };

  // Called when user logs out
  const handleLogout = () => {
    setUserEmail(null);
    setActiveMFE("booking");
  };

  // When navigating to notifications, mark all as read
  const handleNavigate = (mfe) => {
    setActiveMFE(mfe);
    if (mfe === "notifications") {
      markAllRead();
    }
  };

  return (
    <div>
      {userEmail && (
        <Header
          userEmail={userEmail}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          unreadCount={unreadCount}
        />
      )}

      {/* Toast notification - shows on any page */}
      <ToastNotification notification={toastNotification} onDismiss={dismissToast} />

      <main style={{ padding: "1rem", marginTop: userEmail ? "70px" : "0", minHeight: "calc(100vh - 70px)" }}>
        {!userEmail && <AuthMFE onLogin={handleLogin} />}
        {userEmail && activeMFE === "booking" && <BookingMFE userEmail={userEmail} />}
        {userEmail && activeMFE === "notifications" && (
          <NotificationsMFE
            userEmail={userEmail}
            notifications={notifications}
            connected={connected}
            onClear={clearNotifications}
          />
        )}
      </main>
    </div>
  );
}

export default App;
