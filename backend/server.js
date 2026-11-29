
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import apiRoutes from "./routes/api.js";

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(helmet());

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  })
);

app.use(express.json());
app.use(morgan("dev"));

// Basic API route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to FestPulse API!",
  });
});

// Database health check
app.get("/api/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    server: "Running",
    database: isConnected ? "Connected" : "Disconnected",
  });
});

// Application API routes
app.use("/api", apiRoutes);

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`FestPulse server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
