import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import gateRoutes from "./routes/gateRoutes.js";
import { Server } from "socket.io";
import http from "http";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/gate", gateRoutes);

// Create HTTP server + Socket.io
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Socket.io connection
io.on("connection", (socket) => {
  console.log("⚡ Client connected");

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected");
  });
});

// Make io available to routes
app.set("io", io);

// Connect MongoDB & start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    server.listen(4000, () =>
      console.log("🚀 Server running on http://localhost:4000")
    );
  })
  .catch((err) => console.error(err));
