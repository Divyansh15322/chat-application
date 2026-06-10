import React, { useState } from "react";

const PRESET_ROOMS = ["General", "Tech Talk", "Random", "Gaming", "Music"];

export default function JoinScreen({ user, onJoin, onLogout }) {
  const [room, setRoom] = useState("");
  const [customRoom, setCustomRoom] = useState("");
  const [error, setError] = useState("");

  const handleJoin = (e) => {
    e.preventDefault();
    const finalRoom = room === "__custom__" ? customRoom.trim() : room;
    if (!finalRoom) return setError("Pick or enter a room name.");
    setError("");
    onJoin(finalRoom);
  };

  return (
    <div className="join-screen">
      <div className="join-card">
        <div className="join-logo">
          <svg viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="20" fill="#6C63FF" />
            <path d="M10 14h20v10a2 2 0 01-2 2H12a2 2 0 01-2-2V14z" fill="white" opacity="0.9" />
            <path d="M14 28l4-4h2l4 4" fill="white" opacity="0.7" />
            <circle cx="15" cy="19" r="1.5" fill="#6C63FF" />
            <circle cx="20" cy="19" r="1.5" fill="#6C63FF" />
            <circle cx="25" cy="19" r="1.5" fill="#6C63FF" />
          </svg>
        </div>
        <h1>LiveChat</h1>

        <div className="join-user-banner">
          <div className="join-avatar">{user.username[0].toUpperCase()}</div>
          <div>
            <p className="join-welcome">Welcome back,</p>
            <p className="join-username">{user.username}</p>
          </div>
          <button className="join-logout-btn" onClick={onLogout} title="Sign out">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleJoin}>
          <div className="field">
            <label>Choose a Room</label>
            <div className="room-pills">
              {PRESET_ROOMS.map((r) => (
                <button
                  key={r} type="button"
                  className={`pill ${room === r ? "active" : ""}`}
                  onClick={() => setRoom(r)}
                >
                  {r}
                </button>
              ))}
              <button
                type="button"
                className={`pill ${room === "__custom__" ? "active" : ""}`}
                onClick={() => setRoom("__custom__")}
              >
                + Custom
              </button>
            </div>
          </div>

          {room === "__custom__" && (
            <div className="field">
              <input
                type="text"
                placeholder="Room name…"
                value={customRoom}
                onChange={(e) => setCustomRoom(e.target.value)}
                maxLength={30}
                autoFocus
              />
            </div>
          )}

          {error && <p className="error">{error}</p>}

          <button type="submit" className="join-btn">
            Join Room →
          </button>
        </form>
      </div>
    </div>
  );
}
