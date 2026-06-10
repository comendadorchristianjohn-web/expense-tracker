import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db";



export const facebookLogin = async (req: Request, res: Response) => {
  // Read env vars at request time (after dotenv.config() has run)
  const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID || process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
  const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-apexwealth";

  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: "Missing required field (accessToken)" });
    }

    let email = "";
    let name = "";

    // Check if it's the development simulator fallback
    if (accessToken.startsWith("mock-fb-token:")) {
      const parts = accessToken.split(":");
      name = parts[1] || "Facebook User";
      email = (parts[2] || "fb-user@example.com").toLowerCase().trim();
      console.log(`[Facebook Dev Mode] Authenticated simulated user ${name} (${email})`);
    } else if (FACEBOOK_APP_ID && FACEBOOK_APP_ID !== "YOUR_FACEBOOK_APP_ID" && !FACEBOOK_APP_ID.includes("dummy")) {
      // Production: Verify the access token with the Facebook Graph API
      try {
        const response = await fetch(
          `https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`
        );

        if (!response.ok) {
          const errData: any = await response.json();
          throw new Error(errData?.error?.message || "Failed to fetch user from Facebook");
        }

        const data: any = await response.json();
        if (!data || !data.email) {
          return res.status(400).json({
            error: "Unable to retrieve email from Facebook account. Please ensure your Facebook account has a verified email address.",
          });
        }

        email = data.email.toLowerCase().trim();
        name = data.name || "Facebook User";
      } catch (err: any) {
        console.error("Facebook token verification failed:", err);
        return res.status(400).json({ error: "Facebook verification failed: " + err.message });
      }
    } else {
      // Fallback: If no App ID is configured, allow simulated token format
      return res.status(400).json({
        error: "Facebook App ID not configured. Please configure FACEBOOK_APP_ID in backend .env to enable production logins.",
      });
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
      console.log(`Facebook user created in database: ${name} (${email})`);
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
