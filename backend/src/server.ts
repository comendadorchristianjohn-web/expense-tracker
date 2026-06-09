import dotenv from "dotenv";
// Load environment variables immediately
dotenv.config();

import express from "express";
import cors from "cors";
import apiRoutes from "./routes/api";
import { prisma } from "./db";

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS — allow local dev + production Vercel frontend + preview URLs
const allowedOrigins = [
  "http://localhost:3000",
  "https://expense-tracker-six-delta-58.vercel.app",
  process.env.FRONTEND_URL || ""
];

app.use(cors({
  origin: (origin, callback) => {
    // If no origin (like mobile apps or curl), allow it
    if (!origin) return callback(null, true);
    
    // Check if origin is in the allowed list or is a Vercel preview domain
    const isAllowed = allowedOrigins.includes(origin) || origin.endsWith(".vercel.app");
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
}));

// Parse JSON request bodies
app.use(express.json());

// Main Router
app.use("/api", apiRoutes);

// Simple Health Check
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Expense Tracker API is running" });
});

// Database preflight verification and Server start
async function startServer() {
  try {
    // Try to run a simple query to verify db connection
    await prisma.user.findFirst();
    console.log("Database connection established successfully.");
    
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed. Make sure to run database migrations first.", error);
    process.exit(1);
  }
}

startServer();
