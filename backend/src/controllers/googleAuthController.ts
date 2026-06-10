import { Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db";


export const googleLogin = async (req: Request, res: Response) => {
  // Read env vars at request time (after dotenv.config() has run)
  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-apexwealth";
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: "Missing required field (idToken)" });
    }

    let email = "";
    let name = "";

    if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID") {
      // Production: Securely verify the Google ID token
      try {
        const client = new OAuth2Client(GOOGLE_CLIENT_ID);
        const ticket = await client.verifyIdToken({
          idToken,
          audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email || !payload.name) {
          return res.status(400).json({ error: "Invalid ID token payload" });
        }
        email = payload.email.toLowerCase().trim();
        name = payload.name;
      } catch (err: any) {
        console.error("Token verification failed:", err);
        return res.status(400).json({ error: "Google token verification failed: " + err.message });
      }
    } else {
      // Local Dev Mode: Decode JWT directly without signature verification if no CLIENT_ID is configured
      try {
        const base64Url = idToken.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          Buffer.from(base64, "base64")
            .toString()
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        );
        const payload = JSON.parse(jsonPayload);
        if (!payload || !payload.email || !payload.name) {
          return res.status(400).json({ error: "Invalid JWT payload" });
        }
        email = payload.email.toLowerCase().trim();
        name = payload.name;
        console.log(`[Google Dev Mode] Decoded user ${name} (${email}) without verifying signature.`);
      } catch (err: any) {
        console.error("Direct decode failed:", err);
        return res.status(400).json({ error: "Invalid token format: " + err.message });
      }
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Create user with a random secure password
      const randomPassword = Math.random().toString(36).substring(2, 15);
      const passwordHash = await bcrypt.hash(randomPassword, 10);

      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
        },
      });
      console.log(`Google user created in database: ${name} (${email})`);
    }

    // Generate backend JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "30d",
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
