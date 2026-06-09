import React, { useState, useEffect } from "react";
import { X, DollarSign, Calendar } from "lucide-react";
import { Category, Budget } from "../lib/api";

interface BudgetFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSubmit: (data: {
    categoryId: string;
    amount: number;
    month: number;
    year: number;
  }) => Promise<void>;
  budgetToEdit?: Budget | null;
}

export default function BudgetForm({
  isOpen,
  onClose,
  categories,
  onSubmit,
  budgetToEdit,
}: BudgetFormProps) {
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const expenseCategories = categories.filter((c) => c.type === "EXPENSE");

  // Populate form if editing
  useEffect(() => {
    if (budgetToEdit) {
      setCategoryId(budgetToEdit.categoryId);
      setAmount(budgetToEdit.amount.toString());
      setMonth(budgetToEdit.month);
      setYear(budgetToEdit.year);
    } else {
      setCategoryId(expenseCategories[0]?.id || "");
      setAmount("");
      setMonth(new Date().getMonth() + 1);
      setYear(new Date().getFullYear());
    }
    setError("");
  }, [budgetToEdit, isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0) {
      setError("Please enter a valid, positive limit.");
      setLoading(false);
      return;
    }

    if (!categoryId) {
      setError("Please select an expense category.");
      setLoading(false);
      return;
    }

    try {
      await onSubmit({
        categoryId,
        amount: parsedAmount,
        month,
        year,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save budget limit.");
    } finally {
      setLoading(false);
    }
  };

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
          <h3 className="text-lg font-bold text-zinc-100">
            {budgetToEdit ? "Modify Budget Limit" : "Set Monthly Budget"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-4 rounded-xl border border-rose-900/30 bg-rose-950/20 px-4 py-3 text-sm text-rose-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Category selection */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={!!budgetToEdit}
              className="mt-1.5 block w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-3 px-4 text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer disabled:opacity-50"
            >
              <option value="" disabled>Select a category</option>
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {budgetToEdit && (
              <p className="mt-1 text-xs text-zinc-500">Category cannot be changed for an existing budget.</p>
            )}
          </div>

          {/* Budget Limit amount */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Budget Limit</label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <DollarSign className="h-5 w-5 text-zinc-500" />
              </div>
              <input
                type="number"
                step="1"
                placeholder="e.g. 500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="block w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-3 pl-10 pr-4 text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Month & Year Selectors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                disabled={!!budgetToEdit}
                className="mt-1.5 block w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-3 px-4 text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer disabled:opacity-50"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                disabled={!!budgetToEdit}
                className="mt-1.5 block w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-3 px-4 text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer disabled:opacity-50"
              >
                {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit buttons */}
          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full rounded-xl border border-zinc-800 py-3 text-sm font-semibold text-zinc-300 hover:bg-zinc-900 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Limit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
