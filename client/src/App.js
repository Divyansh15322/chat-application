import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import OAuthCallback from "./pages/OAuthCallback";
import JoinScreen from "./components/JoinScreen";
import ChatRoom from "./components/ChatRoom";
import "./App.css";

const SERVER_URL = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

function AppInner() {
  const { user, token, loading, logout } = useAuth();
  const [room, setRoom] = useState(null);
  const socketRef = useRef(null);

  // Check if this is the Google OAuth callback
  const isOAuthCallback = window.location.pathname === "/auth/callback";

  // Connect socket when user logs in
  useEffect(() => {
    if (!token || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }
    socketRef.current = io(SERVER_URL, {
      auth: { token },
      autoConnect: true,
    });
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [token, user]);

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="oauth-callback-card">
          <div className="spinner" />
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  if (isOAuthCallback) return <OAuthCallback />;
  if (!user) return <AuthPage />;
  if (!room) return <JoinScreen user={user} onJoin={setRoom} onLogout={logout} />;

  return (
    <ChatRoom
      username={user.username}
      room={room}
      socket={socketRef.current}
      onLeave={() => setRoom(null)}
      onLogout={logout}
      user={user}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
