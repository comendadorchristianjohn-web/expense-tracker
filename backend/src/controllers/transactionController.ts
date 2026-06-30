import { Response } from "express";
import { prisma } from "../db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const getTransactions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { categoryId, type, startDate, endDate, search } = req.query;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const whereClause: any = {
      userId: String(userId),
    };

    if (categoryId) {
      whereClause.categoryId = String(categoryId);
    }

    if (type) {
      whereClause.category = {
        type: String(type).toUpperCase(), // INCOME or EXPENSE
      };
    }

    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) {
        whereClause.date.gte = new Date(String(startDate));
      }
      if (endDate) {
        whereClause.date.lte = new Date(String(endDate));
      }
    }

    if (search) {
      whereClause.description = {
        contains: String(search),
      };
    }

    const transactions = await prisma.transaction.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      orderBy: {
        date: "desc",
      },
      take: 200,
    });

    return res.json(transactions);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const createTransaction = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { amount, description, date, categoryId } = req.body;

    if (!userId || !categoryId || amount === undefined || !description) {
      return res.status(400).json({ error: "Missing required fields (amount, description, categoryId)" });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: "Amount must be a positive number" });
    }

    const userExists = await prisma.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    const categoryExists = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!categoryExists) {
      return res.status(404).json({ error: "Category not found" });
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parsedAmount,
        description,
        date: date ? new Date(date) : new Date(),
        userId,
        categoryId,
      },
      include: {
        category: true,
      },
    });

    return res.status(201).json(transaction);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const updateTransaction = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;
    const { amount, description, date, categoryId } = req.body;

    const existingTx = await prisma.transaction.findUnique({ where: { id } });
    if (!existingTx) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (existingTx.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized to update this transaction" });
    }

    const updateData: any = {};

    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ error: "Amount must be a positive number" });
      }
      updateData.amount = parsedAmount;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (date !== undefined) {
      updateData.date = new Date(date);
    }

    if (categoryId !== undefined) {
      const categoryExists = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!categoryExists) {
        return res.status(404).json({ error: "Category not found" });
      }
      updateData.categoryId = categoryId;
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });

    return res.json(transaction);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const deleteTransaction = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;

    const existingTx = await prisma.transaction.findUnique({ where: { id } });
    if (!existingTx) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (existingTx.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized to delete this transaction" });
    }

    await prisma.transaction.delete({ where: { id } });

    return res.json({ message: "Transaction deleted successfully" });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
