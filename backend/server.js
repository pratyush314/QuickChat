import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connectDB } from "#config/db.js";
import userRouter from "#routes/user.route.js";
import messageRouter from "#routes/message.route.js";
import { Server } from "socket.io";

//! Create an Express and HTTP server
const app = express();
const server = http.createServer(app);

//! Socket Server  :
export const io = new Server(server, {
  cors: { origin: "*" },
  connectionStateRecovery: true,
});

//! {userId:socketId}
export const userSocketMap = {};

//! Socket Connection handler :
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log(`User connected ${userId}`);
  if (userId) {
    userSocketMap[userId] = socket.id;
  }
  io.emit("getOnlineUsers", Object.keys(userSocketMap));
  socket.on("disconnect", () => {
    console.log(`User disconnected ${userId}`);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

//! Middleware Setup :

app.use(express.json({ limit: "4mb" }));
app.use(cors());

app.use("/api/status", (req, res) => res.send("Server is Live"));
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

//! Connect to DB :
await connectDB();

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});
