import React, { useState } from "react";
import { X, Trash2, Tag, Plus } from "lucide-react";
import { Category } from "../lib/api";

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onCreate: (data: { name: string; type: "INCOME" | "EXPENSE"; color: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function CategoryForm({
  isOpen,
  onClose,
  categories,
  onCreate,
  onDelete,
}: CategoryFormProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [selectedColor, setSelectedColor] = useState("#8b5cf6");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const colors = [
    "#ef4444", // Rose/Red
    "#f59e0b", // Amber/Orange
    "#10b981", // Emerald/Green
    "#06b6d4", // Cyan/Teal
    "#3b82f6", // Blue
    "#8b5cf6", // Violet/Purple
    "#ec4899", // Pink
    "#6b7280", // Gray
  ];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!name.trim()) {
      setError("Please enter a category name.");
      setLoading(false);
      return;
    }

    // Check if category name already exists for this type
    const exists = categories.some(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.type === type
    );
    if (exists) {
      setError(`A category named "${name}" already exists for ${type.toLowerCase()}s.`);
      setLoading(false);
      return;
    }

    try {
      await onCreate({
        name: name.trim(),
        type,
        color: selectedColor,
      });
      setName("");
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to create category.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (
      confirm(
        `Warning: Deleting the category "${catName}" will also delete all transactions and budgets linked to it. Are you sure you want to proceed?`
      )
    ) {
      try {
        await onDelete(id);
      } catch (err: any) {
        setError(err.message || "Failed to delete category.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">Manage Categories</h3>
          <button
            onClick={onClose}
            className="cursor-target rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600">
            {error}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* List of existing categories */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Existing Categories</h4>
            <div className="h-64 overflow-y-auto pr-2 space-y-3">
              {/* Expense List */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Expenses</span>
                {categories
                  .filter((c) => c.type === "EXPENSE")
                  .map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-medium text-slate-700">{cat.name}</span>
                      </div>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className="cursor-target rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>

              {/* Income List */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Incomes</span>
                {categories
                  .filter((c) => c.type === "INCOME")
                  .map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-medium text-slate-700">{cat.name}</span>
                      </div>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Form to add new category */}
          <div className="border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Create New</h4>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Type toggle */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category Type</label>
                <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setType("EXPENSE")}
                    className={`cursor-target rounded-md py-1.5 text-xs font-semibold transition-all ${
                      type === "EXPENSE"
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("INCOME")}
                    className={`cursor-target rounded-md py-1.5 text-xs font-semibold transition-all ${
                      type === "INCOME"
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Name Input */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category Name</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                    <Tag className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Subscriptions"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Color Grid Selector */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Theme Color</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`h-7 rounded-lg border-2 transition-all ${
                        selectedColor === c ? "border-slate-800 scale-105" : "border-transparent hover:scale-102"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="cursor-target w-full flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 py-2.5 text-xs font-bold text-white hover:bg-violet-500 transition-all shadow-md shadow-violet-500/10 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{loading ? "Creating..." : "Create Category"}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="cursor-target rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
