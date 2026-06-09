import { Response } from "express";
import { prisma } from "../db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const getBudgets = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { month, year } = req.query;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const today = new Date();
    const parsedMonth = month ? parseInt(String(month)) : today.getMonth() + 1;
    const parsedYear = year ? parseInt(String(year)) : today.getFullYear();

    if (isNaN(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
      return res.status(400).json({ error: "Month must be a number between 1 and 12" });
    }
    if (isNaN(parsedYear) || parsedYear < 1000) {
      return res.status(400).json({ error: "Invalid Year" });
    }

    const budgets = await prisma.budget.findMany({
      where: {
        userId: String(userId),
        month: parsedMonth,
        year: parsedYear,
      },
      include: {
        category: true,
      },
    });

    return res.json(budgets);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const upsertBudget = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { categoryId, amount, month, year } = req.body;

    if (!userId || !categoryId || amount === undefined) {
      return res.status(400).json({ error: "Missing required fields (categoryId, amount)" });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0) {
      return res.status(400).json({ error: "Amount must be a non-negative number" });
    }

    const today = new Date();
    const parsedMonth = month ? parseInt(month) : today.getMonth() + 1;
    const parsedYear = year ? parseInt(year) : today.getFullYear();

    const userExists = await prisma.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    const categoryExists = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!categoryExists) {
      return res.status(404).json({ error: "Category not found" });
    }

    // Prisma 7 upsert uses the compound unique constraint @@unique([userId, categoryId, month, year])
    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId,
          categoryId,
          month: parsedMonth,
          year: parsedYear,
        },
      },
      update: {
        amount: parsedAmount,
      },
      create: {
        userId,
        categoryId,
        amount: parsedAmount,
        month: parsedMonth,
        year: parsedYear,
      },
      include: {
        category: true,
      },
    });

    return res.json(budget);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const deleteBudget = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;

    const existingBudget = await prisma.budget.findUnique({ where: { id } });
    if (!existingBudget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (existingBudget.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized to delete this budget" });
    }

    await prisma.budget.delete({ where: { id } });

    return res.json({ message: "Budget deleted successfully" });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
