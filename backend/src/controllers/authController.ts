import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

// Read JWT_SECRET lazily to ensure dotenv.config() has run first
const getJwtSecret = () => process.env.JWT_SECRET || "super-secret-key-apexwealth";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Missing required fields (name, email, password)" });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: emailLower },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create the user
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: emailLower,
        passwordHash,
      },
    });

    // Create a default Category structure for the new user if they have none
    const defaultCategories = [
      { name: "Salary", type: "INCOME", icon: "Briefcase", color: "#10B981" },
      { name: "Freelance", type: "INCOME", icon: "Laptop", color: "#3B82F6" },
      { name: "Food & Dining", type: "EXPENSE", icon: "Utensils", color: "#EF4444" },
      { name: "Housing & Rent", type: "EXPENSE", icon: "Home", color: "#F59E0B" },
      { name: "Utilities", type: "EXPENSE", icon: "Zap", color: "#06B6D4" },
      { name: "Transportation", type: "EXPENSE", icon: "Car", color: "#3B82F6" },
      { name: "Entertainment", type: "EXPENSE", icon: "Film", color: "#8B5CF6" },
      { name: "Shopping", type: "EXPENSE", icon: "ShoppingBag", color: "#EC4899" },
    ];

    // Note: Categories in schema.prisma are NOT scoped to user!
    // Wait, in schema.prisma, Category is global (it has no userId field). 
    // Yes! Let's check schema.prisma: Category has no userId, it has `transactions` and `budgets`.
    // So categories are global. We do not need to create categories per user! Perfect.

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: "30d", // Long expiration for convenience
    });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Missing required fields (email, password)" });
    }

    const emailLower = email.toLowerCase().trim();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: emailLower },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: "30d",
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      currency: user.currency,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const socialLogin = async (req: Request, res: Response) => {
  try {
    const { name, email, provider } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: "Missing required fields (email, name)" });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: emailLower },
    });

    if (!user) {
      // Create a dummy password hash since password is required in schema
      const randomPassword = Math.random().toString(36).substring(2, 15);
      const passwordHash = await bcrypt.hash(randomPassword, 10);

      user = await prisma.user.create({
        data: {
          name: name.trim(),
          email: emailLower,
          passwordHash,
        },
      });
      console.log(`Social User created via ${provider || "OAuth"}: ${user.name} (${user.id})`);
    } else {
      console.log(`Social Login via ${provider || "OAuth"}: ${user.name} (${user.id})`);
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: "30d",
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { name, avatar, currency } = req.body;
    
    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (avatar !== undefined) updateData.avatar = avatar;
    if (currency !== undefined) updateData.currency = currency;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      currency: user.currency,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
