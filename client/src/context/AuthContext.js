import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const API = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("chat_token"));
  const [loading, setLoading] = useState(true);

  // On mount, validate existing token
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        else clearAuth();
      })
      .catch(() => clearAuth())
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  function saveAuth(token, user) {
    localStorage.setItem("chat_token", token);
    setToken(token);
    setUser(user);
  }

  function clearAuth() {
    localStorage.removeItem("chat_token");
    setToken(null);
    setUser(null);
  }

  // Register with email/password
  const register = useCallback(async (username, email, password) => {
    const res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    saveAuth(data.token, data.user);
    return data.user;
  }, []);

  // Login with email/password
  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");
    saveAuth(data.token, data.user);
    return data.user;
  }, []);

  // Google OAuth — opens redirect flow
  const loginWithGoogle = useCallback(() => {
    window.location.href = `${API}/api/auth/google`;
  }, []);

  // Handle Google OAuth callback (token in URL)
  const handleOAuthCallback = useCallback((tokenFromUrl) => {
    if (!tokenFromUrl) return;
    fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${tokenFromUrl}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.user) saveAuth(tokenFromUrl, data.user);
      })
      .catch(() => {});
  }, []);

  const logout = useCallback(() => clearAuth(), []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, loginWithGoogle, handleOAuthCallback, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
