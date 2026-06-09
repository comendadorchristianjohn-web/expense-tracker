import { Request, Response } from "express";
import { prisma } from "../db";

export const getDefaultUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ error: "No user found. Please seed the database." });
    }
    return res.json(user);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
