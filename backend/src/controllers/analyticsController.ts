import { Response } from "express";
import { prisma } from "../db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { month, year } = req.query;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const today = new Date();
    const parsedMonth = month ? parseInt(String(month)) : today.getMonth() + 1;
    const parsedYear = year ? parseInt(String(year)) : today.getFullYear();

    // 1. Get current month date range
    const startOfMonth = new Date(parsedYear, parsedMonth - 1, 1, 0, 0, 0);
    const endOfMonth = new Date(parsedYear, parsedMonth, 0, 23, 59, 59, 999);

    // 2. Fetch all transactions for this user for the current month
    const monthlyTransactions = await prisma.transaction.findMany({
      where: {
        userId: String(userId),
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      include: {
        category: true,
      },
    });

    // Calculate totals
    let totalIncome = 0;
    let totalExpense = 0;

    monthlyTransactions.forEach((tx) => {
      if (tx.category.type === "INCOME") {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
      }
    });

    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // 3. Category Breakdown (Expenses only)
    const expenseMap: Record<string, { name: string; color: string; value: number }> = {};
    monthlyTransactions
      .filter((tx) => tx.category.type === "EXPENSE")
      .forEach((tx) => {
        const cat = tx.category;
        if (!expenseMap[cat.id]) {
          expenseMap[cat.id] = {
            name: cat.name,
            color: cat.color,
            value: 0,
          };
        }
        expenseMap[cat.id].value += tx.amount;
      });

    const categoryBreakdown = Object.values(expenseMap).map((item) => ({
      ...item,
      percentage: totalExpense > 0 ? (item.value / totalExpense) * 100 : 0,
    }));

    // 4. Budget Progress (Get budgets and map actual spending)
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

    const budgetProgress = budgets.map((b) => {
      const actualSpend = monthlyTransactions
        .filter((tx) => tx.categoryId === b.categoryId && tx.category.type === "EXPENSE")
        .reduce((sum, tx) => sum + tx.amount, 0);

      return {
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category.name,
        categoryColor: b.category.color,
        categoryIcon: b.category.icon,
        budgetLimit: b.amount,
        actualSpend,
        progress: b.amount > 0 ? (actualSpend / b.amount) * 100 : 0,
        isOverBudget: actualSpend > b.amount,
      };
    });

    // 5. Monthly Trend (Past 6 Months)
    const monthlyTrend = [];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const oldestMonthDate = new Date(parsedYear, parsedMonth - 1 - 5, 1, 0, 0, 0);
    const newestMonthDate = new Date(parsedYear, parsedMonth, 0, 23, 59, 59, 999);

    const sixMonthTransactions = await prisma.transaction.findMany({
      where: {
        userId: String(userId),
        date: {
          gte: oldestMonthDate,
          lte: newestMonthDate,
        },
      },
      include: {
        category: true,
      },
    });

    for (let i = 5; i >= 0; i--) {
      const targetMonthDate = new Date(parsedYear, parsedMonth - 1 - i, 1);
      const m = targetMonthDate.getMonth() + 1;
      const y = targetMonthDate.getFullYear();
      
      const start = new Date(y, m - 1, 1, 0, 0, 0);
      const end = new Date(y, m, 0, 23, 59, 59, 999);

      let inc = 0;
      let exp = 0;

      sixMonthTransactions.forEach((t) => {
        if (t.date >= start && t.date <= end) {
          if (t.category.type === "INCOME") {
            inc += t.amount;
          } else {
            exp += t.amount;
          }
        }
      });

      monthlyTrend.push({
        month: `${monthNames[m - 1]} ${y.toString().slice(-2)}`,
        income: inc,
        expense: exp,
      });
    }

    return res.json({
      summary: {
        totalIncome,
        totalExpense,
        netBalance,
        savingsRate: Math.max(0, savingsRate), // Keep savings rate non-negative for display logic, or let client handle
      },
      categoryBreakdown,
      budgetProgress,
      monthlyTrend,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
