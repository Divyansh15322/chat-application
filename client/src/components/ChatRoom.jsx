import React, { useState, useEffect, useRef, useCallback } from "react";
import Message from "./Message";
import Sidebar from "./Sidebar";

export default function ChatRoom({ username, room, socket, onLeave, onLogout, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!socket) return;

    // Join the room
    socket.emit("join_room", { username, room });

    // Receive message history
    const onHistory = (history) => setMessages(history);
    socket.on("chat_history", onHistory);

    // Receive new messages
    const onMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };
    socket.on("receive_message", onMessage);

    // Room users update
    const onUsers = (userList) => setUsers(userList);
    socket.on("room_users", onUsers);

    // Typing indicator
    const onTyping = ({ username: typingUser, isTyping }) => {
      setTypingUsers((prev) =>
        isTyping
          ? prev.includes(typingUser) ? prev : [...prev, typingUser]
          : prev.filter((u) => u !== typingUser)
      );
    };
    socket.on("user_typing", onTyping);

    return () => {
      socket.off("chat_history", onHistory);
      socket.off("receive_message", onMessage);
      socket.off("room_users", onUsers);
      socket.off("user_typing", onTyping);
    };
  }, [socket, username, room]);

  useEffect(scrollToBottom, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    socket.emit("send_message", { text: input.trim(), room });
    setInput("");
    socket.emit("typing", { room, isTyping: false });
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    socket.emit("typing", { room, isTyping: true });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing", { room, isTyping: false });
    }, 1500);
  };

  const typingText =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing…`
      : typingUsers.length > 1
      ? `${typingUsers.slice(0, -1).join(", ")} and ${typingUsers.slice(-1)} are typing…`
      : "";

  return (
    <div className="chat-layout">
      <Sidebar
        room={room}
        users={users}
        currentUser={username}
        onLeave={onLeave}
        onLogout={onLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="chat-main">
        {/* Top bar */}
        <header className="chat-header">
          <button
            className="menu-btn"
            onClick={() => setSidebarOpen((o) => !o)}
          >
            ☰
          </button>
          <h2># {room}</h2>
          <span className="header-count">{users.length} online</span>
        </header>

        {/* Messages */}
        <div className="messages-area">
          {messages.map((msg) => (
            <Message
              key={msg.id}
              msg={msg}
              isOwn={msg.socketId === socket?.id}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        <div className="typing-indicator">
          {typingText && (
            <>
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              {typingText}
            </>
          )}
        </div>

        {/* Input */}
        <form className="chat-input-bar" onSubmit={handleSend}>
          <input
            type="text"
            placeholder={`Message #${room}…`}
            value={input}
            onChange={handleInputChange}
            autoFocus
            maxLength={500}
          />
          <button type="submit" disabled={!input.trim()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
