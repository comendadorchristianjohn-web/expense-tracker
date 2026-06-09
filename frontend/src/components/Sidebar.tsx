"use client";

import React, { useState, useEffect, useRef } from "react";
import { History, User as UserIcon, LogOut, Check, X, Pencil, ChevronDown, Wallet } from "lucide-react";
import { User } from "../lib/api";
import AnimatedList from "./AnimatedList";

interface SidebarProps {
  activeTab: "dashboard" | "transactions" | "budgets";
  setActiveTab: (tab: "dashboard" | "transactions" | "budgets") => void;
  user: User | null;
  currency: string;
  setCurrency: (c: string) => void;
}

const CURRENCIES = [
  { code: "USD", flag: "🇺🇸", name: "US Dollar",          symbol: "$"   },
  { code: "PHP", flag: "🇵🇭", name: "Philippine Peso",    symbol: "₱"   },
  { code: "EUR", flag: "🇪🇺", name: "Euro",                symbol: "€"   },
  { code: "GBP", flag: "🇬🇧", name: "British Pound",       symbol: "£"   },
  { code: "JPY", flag: "🇯🇵", name: "Japanese Yen",        symbol: "¥"   },
  { code: "KRW", flag: "🇰🇷", name: "Korean Won",          symbol: "₩"   },
  { code: "CNY", flag: "🇨🇳", name: "Chinese Yuan",        symbol: "¥"   },
  { code: "AUD", flag: "🇦🇺", name: "Australian Dollar",   symbol: "A$"  },
  { code: "CAD", flag: "🇨🇦", name: "Canadian Dollar",     symbol: "C$"  },
  { code: "SGD", flag: "🇸🇬", name: "Singapore Dollar",    symbol: "S$"  },
  { code: "INR", flag: "🇮🇳", name: "Indian Rupee",        symbol: "₹"   },
  { code: "MYR", flag: "🇲🇾", name: "Malaysian Ringgit",   symbol: "RM"  },
  { code: "THB", flag: "🇹🇭", name: "Thai Baht",           symbol: "฿"   },
  { code: "IDR", flag: "🇮🇩", name: "Indonesian Rupiah",   symbol: "Rp"  },
  { code: "HKD", flag: "🇭🇰", name: "Hong Kong Dollar",    symbol: "HK$" },
];

const STORAGE_KEY = "expense_tracker_display_name";

export default function Sidebar({ activeTab, setActiveTab, user, currency, setCurrency }: SidebarProps) {
  const [displayName, setDisplayName] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);

  // Close currency dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Load saved name from localStorage (or fall back to user.name)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setDisplayName(saved);
    } else if (user?.name) {
      setDisplayName(user.name);
    }
  }, [user]);

  const startEdit = () => {
    setEditValue(displayName);
    setIsEditing(true);
  };

  const saveName = () => {
    const trimmed = editValue.trim();
    if (trimmed) {
      setDisplayName(trimmed);
      localStorage.setItem(STORAGE_KEY, trimmed);
    }
    setIsEditing(false);
  };

  const cancelEdit = () => {
    setIsEditing(false);
  };

  const handleSignOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("apexwealth_auth_token");
    window.location.reload();
  };

  const selectedCurrency = CURRENCIES.find(c => c.code === currency) ?? CURRENCIES[0];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-slate-200 bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5 border-b border-slate-100 gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 shadow-sm shrink-0">
          <Wallet className="h-5 w-5 text-white" />
        </div>
        <span className="text-base font-bold tracking-tight text-slate-800">
          ApexWealth
        </span>
      </div>

      {/* User Info — click name to edit */}
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-600 shrink-0">
            <span className="text-xs font-bold uppercase">
              {displayName?.[0] ?? "?"}
            </span>
          </div>

          {isEditing ? (
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <input
                autoFocus
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") cancelEdit(); }}
                className="w-full text-xs font-semibold text-slate-700 border-b border-violet-500 outline-none bg-transparent"
              />
              <button onClick={saveName} className="shrink-0 text-emerald-500 hover:text-emerald-600">
                <Check className="h-3.5 w-3.5" />
              </button>
              <button onClick={cancelEdit} className="shrink-0 text-slate-400 hover:text-slate-600">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <h4 className="truncate text-xs font-semibold text-slate-700">{displayName}</h4>
              <button
                onClick={startEdit}
                title="Edit name"
                className="shrink-0 text-slate-300 hover:text-slate-500 transition-colors"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        <button
          onClick={() => setActiveTab("dashboard")}
          className="cursor-target flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-150 bg-violet-50 text-violet-700"
        >
          <History className="h-4 w-4 text-violet-600" />
          <span>History</span>
        </button>
      </nav>

      {/* Currency Selector — animated dropdown */}
      <div className="px-4 pb-4 border-t border-slate-100 pt-4" ref={currencyRef}>
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
          Currency
        </label>
        <div className="relative">
          {/* Trigger button */}
          <button
            type="button"
            onClick={() => setCurrencyOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-violet-400 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="text-base leading-none">{selectedCurrency.flag}</span>
              <span className="font-bold text-slate-800">{selectedCurrency.code}</span>
              <span className="text-slate-400 font-medium">{selectedCurrency.symbol}</span>
            </span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${currencyOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Animated dropdown */}
          {currencyOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1.5 z-50 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              <AnimatedList
                items={CURRENCIES.map((c) => c.code)}
                initialSelectedIndex={CURRENCIES.findIndex((c) => c.code === currency)}
                showGradients={true}
                enableArrowNavigation={true}
                displayScrollbar={false}
                className="max-h-52 py-1"
                onItemSelect={(code) => {
                  setCurrency(code);
                  setCurrencyOpen(false);
                }}
                renderItem={(code, _index, selected) => {
                  const c = CURRENCIES.find((x) => x.code === code)!;
                  return (
                    <div
                      className={`flex items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-lg mx-1 ${
                        selected
                          ? "bg-violet-50 text-violet-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-base leading-none w-5 shrink-0">{c.flag}</span>
                      <span className="font-bold w-8 shrink-0">{c.code}</span>
                      <span className="text-slate-400 flex-1 text-left truncate">{c.name}</span>
                      <span className={`font-bold shrink-0 ${selected ? "text-violet-600" : "text-slate-500"}`}>{c.symbol}</span>
                    </div>
                  );
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer — functional Sign Out */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleSignOut}
          className="cursor-target flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-500 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
