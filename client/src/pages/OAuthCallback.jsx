import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function OAuthCallback() {
  const { handleOAuthCallback } = useAuth();
  const [status, setStatus] = useState("Completing sign-in…");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const error = params.get("error");

    if (error) {
      setStatus("Sign-in failed. Redirecting…");
      setTimeout(() => (window.location.href = "/"), 2000);
      return;
    }

    if (token) {
      handleOAuthCallback(token);
      // Clean the URL
      window.history.replaceState({}, "", "/");
    } else {
      setStatus("Something went wrong. Redirecting…");
      setTimeout(() => (window.location.href = "/"), 2000);
    }
  }, [handleOAuthCallback]);

  return (
    <div className="auth-screen">
      <div className="oauth-callback-card">
        <div className="spinner" />
        <p>{status}</p>
      </div>
    </div>
  );
}
