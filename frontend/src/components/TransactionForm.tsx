import React, { useState, useEffect, useMemo, memo } from "react";
import { X, Calendar, FileText, Tag } from "lucide-react";
import { Category, Transaction } from "../lib/api";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  PHP: "₱",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  KRW: "₩",
  CNY: "¥",
  AUD: "A$",
  CAD: "C$",
  SGD: "S$",
  INR: "₹",
  MYR: "RM",
  THB: "฿",
  IDR: "Rp",
  HKD: "HK$",
};

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  currency: string;
  onSubmit: (data: {
    amount: number;
    description: string;
    date: string;
    categoryId: string;
  }) => Promise<void>;
  transactionToEdit?: Transaction | null;
}

function TransactionForm({
  isOpen,
  onClose,
  categories,
  currency,
  onSubmit,
  transactionToEdit,
}: TransactionFormProps) {
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Populate form if editing
  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.category.type);
      setAmount(transactionToEdit.amount.toString());
      setDescription(transactionToEdit.description);
      const d = new Date(transactionToEdit.date);
      const formattedDate = d.toISOString().split("T")[0];
      setDate(formattedDate);
      setCategoryId(transactionToEdit.categoryId);
    } else {
      setType("EXPENSE");
      setAmount("");
      setDescription("");
      setDate(new Date().toISOString().split("T")[0]);
      setCategoryId("");
    }
    setError("");
  }, [transactionToEdit, isOpen]);

  // Set default category when type changes
  useEffect(() => {
    if (!transactionToEdit) {
      const filtered = categories.filter((c) => c.type === type);
      if (filtered.length > 0) {
        setCategoryId(filtered[0].id);
      } else {
        setCategoryId("");
      }
    }
  }, [type, categories, transactionToEdit]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid, positive amount.");
      setLoading(false);
      return;
    }

    if (!description.trim()) {
      setError("Please enter a description.");
      setLoading(false);
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      setLoading(false);
      return;
    }

    try {
      await onSubmit({
        amount: parsedAmount,
        description: description.trim(),
        date: date || new Date().toISOString(),
        categoryId,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to submit transaction.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">
            {transactionToEdit ? "Edit Transaction" : "Add Transaction"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Selector Toggle */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Transaction Type
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setType("EXPENSE")}
                className={`rounded-lg py-2 text-sm font-semibold transition-all ${
                  type === "EXPENSE"
                    ? "bg-red-500 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType("INCOME")}
                className={`rounded-lg py-2 text-sm font-semibold transition-all ${
                  type === "INCOME"
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Amount input */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Amount
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <span className="text-sm font-bold text-slate-500">
                  {CURRENCY_SYMBOLS[currency] ?? currency}
                </span>
              </div>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-800 placeholder-slate-300 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Description input */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <FileText className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="e.g. Weekly Groceries"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-800 placeholder-slate-300 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Category selection */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Category
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Tag className="h-4 w-4 text-slate-400" />
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all appearance-none cursor-pointer"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Date
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Calendar className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Submit buttons */}
          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500 transition-all shadow-sm disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(TransactionForm);
