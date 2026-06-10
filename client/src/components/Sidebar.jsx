import React from "react";

function getColor(username) {
  const colors = ["#6C63FF","#FF6584","#43B89C","#F9A825","#E64A19","#1565C0","#6A1B9A","#2E7D32"];
  let hash = 0;
  for (let i = 0; i < username.length; i++) hash += username.charCodeAt(i);
  return colors[hash % colors.length];
}

export default function Sidebar({ room, users, currentUser, onLeave, onLogout, open }) {
  return (
    <aside className={`sidebar ${open ? "mobile-open" : ""}`}>
      <div className="sidebar-header">
        <h2># {room}</h2>
        <span className="online-count">{users.length} online</span>
      </div>

      <div className="user-list">
        <p className="user-list-label">Members</p>
        {users.map((u) => (
          <div key={u.socketId} className="user-item">
            {u.avatar ? (
              <img src={u.avatar} alt={u.username} className="avatar small img-avatar" />
            ) : (
              <div className="avatar small" style={{ background: getColor(u.username) }}>
                {u.username[0].toUpperCase()}
              </div>
            )}
            <span className={u.username === currentUser ? "you" : ""}>
              {u.username}{u.username === currentUser && " (you)"}
            </span>
            <span className="online-dot" />
          </div>
        ))}
      </div>

      <div className="sidebar-actions">
        <button className="leave-btn" onClick={onLeave}>← Leave Room</button>
        <button className="logout-btn" onClick={onLogout}>Sign Out</button>
      </div>
    </aside>
  );
}
