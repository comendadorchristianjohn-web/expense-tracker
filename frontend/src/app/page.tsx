"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Sidebar = dynamic(() => import("../components/Sidebar"), { ssr: false });
const Dashboard = dynamic(() => import("../components/Dashboard"), { ssr: false });
const AuthPage = dynamic(() => import("../components/AuthPage"), { ssr: false });
import { api, User, getStoredToken, setStoredToken } from "../lib/api";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "transactions" | "budgets">("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState("USD");

  const fetchUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getStoredToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const profile = await api.getDefaultUser();
      setUser(profile);
      if (profile.currency) {
        setCurrency(profile.currency);
      }
    } catch (err: any) {
      console.error("Failed to load user:", err);
      const isAuthErr =
        err.message.includes("401") ||
        err.message.includes("403") ||
        err.message.includes("404") ||
        err.message.includes("not found") ||
        err.message.includes("user found") ||
        err.message.includes("token") ||
        err.message.includes("Unauthorized");

      if (isAuthErr) {
        setStoredToken(null);
        setUser(null);
      } else {
        const hostUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:5000` : 'http://localhost:5000';
        setError(
          `Cannot connect to the backend server. Please verify the Express server is running on ${hostUrl} and the database is seeded.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch user on mount
  useEffect(() => {
    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-violet-600" />
          <p className="text-sm font-medium text-slate-400">Loading user profile...</p>
        </div>
      </div>
    );
  }
 
  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Connection Error</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{error}</p>
          <button
            onClick={fetchUser}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 py-3 text-sm font-semibold text-violet-600 transition-all"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  // Show landing page if user is not authenticated
  if (!user) {
    return <AuthPage onSuccess={(u) => {
      setUser(u);
      if (u.currency) setCurrency(u.currency);
    }} />
  }

  return (
    <div className="min-h-screen bg-white pl-64">
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        currency={currency}
        setCurrency={setCurrency}
      />

      {/* Main dashboard content */}
      <main className="min-h-screen">
        <Dashboard
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          currency={currency}
        />
      </main>
    </div>
  );
}
