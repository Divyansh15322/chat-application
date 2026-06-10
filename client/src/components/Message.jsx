import React from "react";

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getColor(username) {
  const colors = [
    "#6C63FF", "#FF6584", "#43B89C", "#F9A825",
    "#E64A19", "#1565C0", "#6A1B9A", "#2E7D32",
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++) hash += username.charCodeAt(i);
  return colors[hash % colors.length];
}

export default function Message({ msg, isOwn }) {
  if (msg.type === "system") {
    return (
      <div className="msg-system">
        <span>{msg.text}</span>
      </div>
    );
  }

  return (
    <div className={`msg-wrapper ${isOwn ? "own" : "other"}`}>
      {!isOwn && (
        <div
          className="avatar"
          style={{ background: getColor(msg.username) }}
        >
          {msg.username[0].toUpperCase()}
        </div>
      )}
      <div className="msg-bubble">
        {!isOwn && (
          <span className="msg-username" style={{ color: getColor(msg.username) }}>
            {msg.username}
          </span>
        )}
        <p className="msg-text">{msg.text}</p>
        <span className="msg-time">{formatTime(msg.timestamp)}</span>
      </div>
    </div>
  );
}
