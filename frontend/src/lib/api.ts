const getBaseUrl = () => {
  if (typeof window !== "undefined" && window.location.hostname.includes("vercel.app")) {
    return "https://expense-tracker-5m16.onrender.com/api";
  }

  const defaultUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  if (typeof window !== "undefined") {
    // If accessing via local network IP (e.g. 192.168.x.x) from a new device,
    // replace localhost in the API URL with the actual device IP to prevent connection timeouts.
    if (window.location.hostname !== "localhost" && defaultUrl.includes("localhost")) {
      return defaultUrl.replace("localhost", window.location.hostname);
    }
  }
  return defaultUrl;
};

const BASE_URL = getBaseUrl();

const TOKEN_KEY = "apexwealth_auth_token";

export const getStoredToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const setStoredToken = (token: string | null) => {
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }
};

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  currency: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  date: string;
  userId: string;
  categoryId: string;
  category: Category;
  createdAt: string;
}

export interface Budget {
  id: string;
  amount: number;
  month: number;
  year: number;
  userId: string;
  categoryId: string;
  category: Category;
}

export interface DashboardSummary {
  summary: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
    savingsRate: number;
  };
  categoryBreakdown: Array<{
    name: string;
    color: string;
    value: number;
    percentage: number;
  }>;
  budgetProgress: Array<{
    id: string;
    categoryId: string;
    categoryName: string;
    categoryColor: string;
    categoryIcon: string;
    budgetLimit: number;
    actualSpend: number;
    progress: number;
    isOverBudget: boolean;
  }>;
  monthlyTrend: Array<{
    month: string;
    income: number;
    expense: number;
  }>;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const token = getStoredToken();
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  login: (data: { email: string; password?: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  register: (data: { name: string; email: string; password?: string }) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  socialLogin: (data: { name: string; email: string; provider: string }) =>
    request<{ token: string; user: User }>("/auth/social", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  googleLogin: (idToken: string) =>
    request<{ token: string; user: User }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    }),

  facebookLogin: (accessToken: string) =>
    request<{ token: string; user: User }>("/auth/facebook", {
      method: "POST",
      body: JSON.stringify({ accessToken }),
    }),

  // User
  getDefaultUser: () => request<User>("/user"),
  updateProfile: (data: { name?: string; avatar?: string; currency?: string }) =>
    request<User>("/user", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Categories
  getCategories: () => request<Category[]>("/categories"),
  createCategory: (data: { name: string; type: "INCOME" | "EXPENSE"; icon?: string; color?: string }) =>
    request<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteCategory: (id: string) =>
    request<{ message: string }>(`/categories/${id}`, {
      method: "DELETE",
    }),

  // Transactions
  getTransactions: (filters: {
    userId: string;
    categoryId?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }) => {
    const params = new URLSearchParams();
    params.append("userId", filters.userId);
    if (filters.categoryId) params.append("categoryId", filters.categoryId);
    if (filters.type) params.append("type", filters.type);
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);
    if (filters.search) params.append("search", filters.search);
    return request<Transaction[]>(`/transactions?${params.toString()}`);
  },

  createTransaction: (data: {
    amount: number;
    description: string;
    date: string;
    userId: string;
    categoryId: string;
  }) =>
    request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateTransaction: (
    id: string,
    data: {
      amount?: number;
      description?: string;
      date?: string;
      categoryId?: string;
    }
  ) =>
    request<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteTransaction: (id: string) =>
    request<{ message: string }>(`/transactions/${id}`, {
      method: "DELETE",
    }),

  // Budgets
  getBudgets: (userId: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    params.append("userId", userId);
    if (month !== undefined) params.append("month", String(month));
    if (year !== undefined) params.append("year", String(year));
    return request<Budget[]>(`/budgets?${params.toString()}`);
  },

  upsertBudget: (data: {
    userId: string;
    categoryId: string;
    amount: number;
    month?: number;
    year?: number;
  }) =>
    request<Budget>("/budgets", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  deleteBudget: (id: string) =>
    request<{ message: string }>(`/budgets/${id}`, {
      method: "DELETE",
    }),

  // Analytics
  getDashboardSummary: (userId: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    params.append("userId", userId);
    if (month !== undefined) params.append("month", String(month));
    if (year !== undefined) params.append("year", String(year));
    return request<DashboardSummary>(`/analytics/summary?${params.toString()}`);
  },

  submitContactForm: async (data: { name: string; email: string; message: string }) => {
    const response = await fetch(`${BASE_URL}/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error || "Failed to send message");
    }

    return response.json();
  },
};
