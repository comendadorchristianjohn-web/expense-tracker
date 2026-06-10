import { Router } from "express";
import { register, login, getMe, socialLogin, updateProfile } from "../controllers/authController";
import { googleLogin } from "../controllers/googleAuthController";
import { facebookLogin } from "../controllers/facebookAuthController";
import { getCategories, createCategory, deleteCategory } from "../controllers/categoryController";
import { submitContact } from "../controllers/contactController";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../controllers/transactionController";
import {
  getBudgets,
  upsertBudget,
  deleteBudget,
} from "../controllers/budgetController";
import { getDashboardSummary } from "../controllers/analyticsController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

// Auth Routes (Public)
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/social", socialLogin);
router.post("/auth/google", googleLogin);
router.post("/auth/facebook", facebookLogin);
router.post("/contact", submitContact);

// Protected Routes (Require Token)
// User Route
router.get("/user", authenticateToken, getMe);
router.put("/user", authenticateToken, updateProfile);

// Category Routes
router.get("/categories", authenticateToken, getCategories);
router.post("/categories", authenticateToken, createCategory);
router.delete("/categories/:id", authenticateToken, deleteCategory);

// Transaction Routes
router.get("/transactions", authenticateToken, getTransactions);
router.post("/transactions", authenticateToken, createTransaction);
router.put("/transactions/:id", authenticateToken, updateTransaction);
router.delete("/transactions/:id", authenticateToken, deleteTransaction);

// Budget Routes
router.get("/budgets", authenticateToken, getBudgets);
router.post("/budgets", authenticateToken, upsertBudget);
router.delete("/budgets/:id", authenticateToken, deleteBudget);

// Analytics Route
router.get("/analytics/summary", authenticateToken, getDashboardSummary);

export default router;
