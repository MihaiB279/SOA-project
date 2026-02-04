import { useState, useEffect, useRef } from "react";

const WS_URL = "ws://localhost:80/ws/notifications";

export default function useGlobalNotifications(userEmail) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const [toastNotification, setToastNotification] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  useEffect(() => {
    if (userEmail) {
      connectWebSocket();
    }

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [userEmail]);

  const connectWebSocket = () => {
    const token = localStorage.getItem("jwt");
    const url = `${WS_URL}?token=${token}&email=${encodeURIComponent(userEmail)}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected!");
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const notification = {
            id: Date.now(),
            type: data.type || "BOOKING",
            message: data.message || event.data,
            timestamp: data.timestamp || new Date().toISOString(),
            bookingId: data.bookingId,
            roomId: data.roomId,
            read: false,
          };
          addNotification(notification);
          showToast(notification);
        } catch (e) {
          const notification = {
            id: Date.now(),
            type: "INFO",
            message: event.data,
            timestamp: new Date().toISOString(),
            read: false,
          };
          addNotification(notification);
          showToast(notification);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setConnected(false);
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 5000);
      };
    } catch (err) {
      console.error("Failed to create WebSocket:", err);
    }
  };

  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev].slice(0, 50));
    if (!notification.read) {
      setUnreadCount((prev) => prev + 1);
    }
  };

  const showToast = (notification) => {
    setToastNotification(notification);
    setTimeout(() => {
      setToastNotification(null);
    }, 5000);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const dismissToast = () => {
    setToastNotification(null);
  };

  return {
    notifications,
    unreadCount,
    connected,
    toastNotification,
    markAllRead,
    clearNotifications,
    dismissToast,
  };
}
