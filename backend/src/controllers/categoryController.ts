import { Request, Response } from "express";
import { prisma } from "../db";

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" }
    });
    return res.json(categories);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, type, icon, color } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: "Missing required fields (name, type)" });
    }

    const typeUpper = String(type).toUpperCase();
    if (typeUpper !== "INCOME" && typeUpper !== "EXPENSE") {
      return res.status(400).json({ error: "Type must be either INCOME or EXPENSE" });
    }

    // Default icon and color if not provided
    const category = await prisma.category.create({
      data: {
        name,
        type: typeUpper,
        icon: icon || "Folder",
        color: color || "#3b82f6",
      },
    });

    return res.status(201).json(category);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    const existingCategory = await prisma.category.findUnique({ where: { id } });
    if (!existingCategory) {
      return res.status(404).json({ error: "Category not found" });
    }

    await prisma.category.delete({ where: { id } });

    return res.json({ message: "Category deleted successfully" });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
