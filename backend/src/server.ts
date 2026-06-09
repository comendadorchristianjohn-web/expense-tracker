import dotenv from "dotenv";
// Load environment variables immediately
dotenv.config();

import express from "express";
import cors from "cors";
import apiRoutes from "./routes/api";
import { prisma } from "./db";

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS — allow request origins dynamically
const corsOptions = {
  origin: true, // This reflects the request origin, allowing all sites while still supporting credentials
  credentials: true,
};
app.use(cors(corsOptions));
app.options(/(.*)/, cors(corsOptions)); // Enable pre-flight request response for all routes using standard regex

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
    
    app.listen(Number(PORT), "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT} (bound to 0.0.0.0)`);
    });
  } catch (error) {
    console.error("Database connection failed. Make sure to run database migrations first.", error);
    process.exit(1);
  }
}

startServer();
