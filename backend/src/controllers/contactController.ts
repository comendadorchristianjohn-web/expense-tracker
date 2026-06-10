import { Request, Response } from "express";
import { prisma } from "../db";

export const submitContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      res.status(400).json({ error: "Name, email, and message are required" });
      return;
    }

    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        message,
      },
    });

    res.status(201).json({ success: true, message: "Contact message sent successfully", data: contactMessage });
  } catch (error) {
    console.error("Submit contact form error:", error);
    res.status(500).json({ error: "Failed to submit contact form" });
  }
};
