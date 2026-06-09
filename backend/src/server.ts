import dotenv from "dotenv";
// Load environment variables immediately
dotenv.config();

import express from "express";
import cors from "cors";
import apiRoutes from "./routes/api";
import { prisma } from "./db";

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS — allow local dev + production Vercel frontend
app.use(cors({
  origin: [
    "http://localhost:3000",
    process.env.FRONTEND_URL || "",
  ],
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
