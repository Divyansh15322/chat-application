require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const passport = require("./middleware/passport");
const authRoutes = require("./routes/auth");
const { socketAuth } = require("./middleware/auth");

const app = express();
const server = http.createServer(app);

// ── MongoDB ───────────────────────────────────────────────
console.log("MONGODB_URI=", process.env.MONGODB_URI);
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/chatapp")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// ── Middleware ────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(passport.initialize());

// ── Routes ────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => res.json({ status: "ok" }));

// ── Socket.IO ─────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Authenticate every socket connection with JWT
io.use(socketAuth);

// Store active users: { socketId -> { username, userId, room } }
const activeUsers = {};
const roomMessages = {};

function getRoomUsers(room) {
  return Object.values(activeUsers).filter((u) => u.room === room);
}

function addRoomMessage(room, message) {
  if (!roomMessages[room]) roomMessages[room] = [];
  roomMessages[room].push(message);
  if (roomMessages[room].length > 50) roomMessages[room].shift();
}

io.on("connection", (socket) => {
  const { username, _id: userId, avatar } = socket.user;
  console.log(`🔌 ${username} connected (${socket.id})`);

  socket.on("join_room", ({ room }) => {
    if (activeUsers[socket.id]) {
      const prevRoom = activeUsers[socket.id].room;
      socket.leave(prevRoom);
      io.to(prevRoom).emit("room_users", getRoomUsers(prevRoom));
      const leaveMsg = {
        id: `${Date.now()}-leave`,
        type: "system",
        text: `${activeUsers[socket.id].username} left the room`,
        timestamp: new Date().toISOString(),
      };
      addRoomMessage(prevRoom, leaveMsg);
      io.to(prevRoom).emit("receive_message", leaveMsg);
    }

    socket.join(room);
    activeUsers[socket.id] = { username, userId: String(userId), room, socketId: socket.id, avatar };

    socket.emit("chat_history", roomMessages[room] || []);

    const joinMsg = {
      id: `${Date.now()}-join`,
      type: "system",
      text: `${username} joined the room`,
      timestamp: new Date().toISOString(),
    };
    addRoomMessage(room, joinMsg);
    io.to(room).emit("receive_message", joinMsg);
    io.to(room).emit("room_users", getRoomUsers(room));

    console.log(`👤 ${username} joined room: ${room}`);
  });

  socket.on("send_message", ({ text, room }) => {
    const user = activeUsers[socket.id];
    if (!user || !text?.trim()) return;

    const message = {
      id: `${Date.now()}-msg`,
      type: "message",
      text: text.trim(),
      username: user.username,
      userId: user.userId,
      socketId: socket.id,
      avatar: user.avatar,
      timestamp: new Date().toISOString(),
    };

    addRoomMessage(room, message);
    io.to(room).emit("receive_message", message);
  });

  socket.on("typing", ({ room, isTyping }) => {
    const user = activeUsers[socket.id];
    if (!user) return;
    socket.to(room).emit("user_typing", { username: user.username, isTyping });
  });

  socket.on("disconnect", () => {
    const user = activeUsers[socket.id];
    if (user) {
      const { username, room } = user;
      delete activeUsers[socket.id];
      const leaveMsg = {
        id: `${Date.now()}-disc`,
        type: "system",
        text: `${username} left the room`,
        timestamp: new Date().toISOString(),
      };
      addRoomMessage(room, leaveMsg);
      io.to(room).emit("receive_message", leaveMsg);
      io.to(room).emit("room_users", getRoomUsers(room));
      console.log(`❌ ${username} disconnected`);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
