import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Message from "./models/Message.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server);

// Connect MongoDB
connectDB();

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Socket.io connection
io.on("connection", async (socket) => {
  console.log("🟢 A user connected:", socket.id);
  

  // Send previous messages on new connection
  const oldMessages = await Message.find().sort({ createdAt: 1 });
  oldMessages.forEach((msg) => socket.emit("chatMessage", msg.text));

  // When a user sends a message
  socket.on("chatMessage", async (msg) => {
    console.log("💬 Message:", msg);
    const message = new Message({ text: msg });
    await message.save();
    io.emit("chatMessage", msg); // Broadcast to all users
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
