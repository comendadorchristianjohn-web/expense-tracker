"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Edit2, 
  FolderOpen,
  ChevronDown
} from "lucide-react";
import { api, User, Category, Transaction, Budget } from "../lib/api";
import TransactionForm from "./TransactionForm";
import CategoryForm from "./CategoryForm";

interface DashboardProps {
  activeTab: "dashboard" | "transactions" | "budgets";
  setActiveTab: (tab: "dashboard" | "transactions" | "budgets") => void;
  user: User | null;
  currency: string;
}

export default function Dashboard({ activeTab, setActiveTab, user, currency }: DashboardProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Selected Month/Year
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    { value: 1, label: "Jan" },
    { value: 2, label: "Feb" },
    { value: 3, label: "Mar" },
    { value: 4, label: "Apr" },
    { value: 5, label: "May" },
    { value: 6, label: "Jun" },
    { value: 7, label: "Jul" },
    { value: 8, label: "Aug" },
    { value: 9, label: "Sep" },
    { value: 10, label: "Oct" },
    { value: 11, label: "Nov" },
    { value: 12, label: "Dec" },
  ];

  const loadData = async () => {
    if (!user) return;
    try {
      const [catsRes, txsRes] = await Promise.all([
        api.getCategories(),
        api.getTransactions({ userId: user.id }),
      ]);
      setCategories(catsRes);
      setTransactions(txsRes);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  // Transaction Operations
  const handleTransactionSubmit = useCallback(async (data: {
    amount: number;
    description: string;
    date: string;
    categoryId: string;
  }) => {
    if (!user) return;

    if (editingTx) {
      await api.updateTransaction(editingTx.id, data);
      setEditingTx(null);
    } else {
      await api.createTransaction({
        ...data,
        userId: user.id,
      });
    }
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, editingTx]);

  const handleTransactionDelete = useCallback(async (id: string) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      await api.deleteTransaction(id);
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Category Operations
  const handleCategoryCreate = useCallback(async (data: { name: string; type: "INCOME" | "EXPENSE"; color: string }) => {
    await api.createCategory(data);
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCategoryDelete = useCallback(async (id: string) => {
    await api.deleteCategory(id);
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Current date reference (real-time)
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Returns true if a given month+year is in the future
  const isFuture = (month: number, year: number) =>
    year > currentYear || (year === currentYear && month > currentMonth);

  // Month navigation helpers (blocked if already at current month)
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (isFuture(selectedMonth, selectedYear)) return; // already at current month
    if (selectedMonth === 12) {
      if (!isFuture(1, selectedYear + 1)) {
        setSelectedMonth(1);
        setSelectedYear((prev) => prev + 1);
      }
    } else {
      if (!isFuture(selectedMonth + 1, selectedYear)) {
        setSelectedMonth((prev) => prev + 1);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-violet-600" />
          <p className="text-xs font-semibold text-slate-500">Loading your history...</p>
        </div>
      </div>
    );
  }

  // Filter transactions by selected month and year
  const filteredTxs = transactions.filter((tx) => {
    const d = new Date(tx.date);
    return d.getFullYear() === selectedYear && d.getMonth() + 1 === selectedMonth;
  });

  // Calculate total income and expenses for the selected month/year
  const totalIncome = filteredTxs
    .filter((tx) => tx.category.type === "INCOME")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = filteredTxs
    .filter((tx) => tx.category.type === "EXPENSE")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netBalance = totalIncome - totalExpense;

  // Format amount using selected currency
  const formatAmount = (amount: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="min-h-screen bg-white px-10 py-8 text-slate-800">
      {/* Upper Navigation & Title Row */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-black tracking-tight text-slate-800">
            Expense and Income History
          </h1>
          
          {/* Year Navigator */}
          <div className="flex items-center gap-2.5 ml-2">
            <button 
              onClick={() => setSelectedYear((y) => y - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 active:bg-slate-100 shadow-xs transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-2xl font-bold text-slate-850 w-16 text-center select-none">
              {selectedYear}
            </span>
            <button 
              onClick={() => { if (selectedYear < currentYear) setSelectedYear((y) => y + 1); }}
              disabled={selectedYear >= currentYear}
              className={`flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-xs transition-all ${
                selectedYear >= currentYear
                  ? "text-slate-200 cursor-not-allowed"
                  : "text-slate-500 hover:bg-slate-50 active:bg-slate-100"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCatModalOpen(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            Add Category
          </button>
          
          <button
            onClick={() => {
              setEditingTx(null);
              setIsTxModalOpen(true);
            }}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-500 shadow-md shadow-violet-600/10 transition-all"
          >
            Add Expense
          </button>
        </div>
      </div>

      {/* Month Selection Bar */}
      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5 mb-8 shadow-xs w-full">
        <button
          onClick={handlePrevMonth}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-500 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex-1 grid grid-cols-12 gap-1 text-center">
          {months.map((m) => {
            const isActive = selectedMonth === m.value;
            const future = isFuture(m.value, selectedYear);
            return (
              <button
                key={m.value}
                onClick={() => { if (!future) setSelectedMonth(m.value); }}
                disabled={future}
                className={`rounded-lg py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? "bg-violet-600 text-white shadow-xs"
                    : future
                    ? "text-slate-200 cursor-not-allowed"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleNextMonth}
          disabled={isFuture(selectedMonth, selectedYear) || (selectedMonth === currentMonth && selectedYear === currentYear)}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            (selectedMonth === currentMonth && selectedYear === currentYear)
              ? "bg-slate-100 text-slate-300 cursor-not-allowed"
              : "bg-violet-600 text-white hover:bg-violet-500"
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-3 gap-5 mb-8 w-full">
        {/* Net Balance (Net Income) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Net Balance</span>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
              {filteredTxs.length} total txs
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={`text-2xl font-black ${netBalance >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {formatAmount(netBalance)}
            </span>
          </div>
        </div>

        {/* Total Income */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total Income</span>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
              {filteredTxs.filter(tx => tx.category.type === "INCOME").length} transactions
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-black text-slate-800">
              {formatAmount(totalIncome)}
            </span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total Expenses</span>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
              {filteredTxs.filter(tx => tx.category.type === "EXPENSE").length} transactions
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-black text-slate-800">
              {formatAmount(totalExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Two-Column Transaction Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
        {/* Income History Table */}
        <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-sm w-full">
          <div className="border-b border-slate-100 bg-slate-50/20 px-5 py-3.5">
            <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Income History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {filteredTxs.filter(tx => tx.category.type === "INCOME").length > 0 ? (
                  filteredTxs
                    .filter(tx => tx.category.type === "INCOME")
                    .map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="py-3 px-4 text-xs text-slate-500 font-medium">
                          {new Date(tx.date).toISOString().split("T")[0]}
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold text-slate-800 truncate max-w-[120px]">
                          {tx.description}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: tx.category.color }} />
                            <span className="font-semibold text-slate-600 truncate max-w-[80px]">{tx.category.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs font-bold text-emerald-600">
                          +{formatAmount(tx.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingTx(tx);
                                setIsTxModalOpen(true);
                              }}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleTransactionDelete(tx.id)}
                              className="rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-red-500 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-450">
                      <FolderOpen className="h-8 w-8 mx-auto stroke-[1.5] mb-2 text-slate-300" />
                      <p className="text-xs font-bold">No income transactions found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expense History Table */}
        <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-sm w-full">
          <div className="border-b border-slate-100 bg-slate-50/20 px-5 py-3.5">
            <h3 className="text-sm font-bold text-violet-700 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              Expense History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {filteredTxs.filter(tx => tx.category.type === "EXPENSE").length > 0 ? (
                  filteredTxs
                    .filter(tx => tx.category.type === "EXPENSE")
                    .map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="py-3 px-4 text-xs text-slate-500 font-medium">
                          {new Date(tx.date).toISOString().split("T")[0]}
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold text-slate-800 truncate max-w-[120px]">
                          {tx.description}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: tx.category.color }} />
                            <span className="font-semibold text-slate-600 truncate max-w-[80px]">{tx.category.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs font-bold text-slate-800">
                          {formatAmount(tx.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingTx(tx);
                                setIsTxModalOpen(true);
                              }}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleTransactionDelete(tx.id)}
                              className="rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-red-500 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-450">
                      <FolderOpen className="h-8 w-8 mx-auto stroke-[1.5] mb-2 text-slate-300" />
                      <p className="text-xs font-bold">No expense transactions found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Transaction Modal */}
      <TransactionForm
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        categories={categories}
        currency={currency}
        onSubmit={handleTransactionSubmit}
        transactionToEdit={editingTx}
      />

      {/* Add / Delete Category Modal */}
      <CategoryForm
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        categories={categories}
        onCreate={handleCategoryCreate}
        onDelete={handleCategoryDelete}
      />
    </div>
  );
}
