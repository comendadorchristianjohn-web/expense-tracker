"use client";

import React, { useState, useEffect } from "react";
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, Loader2, Sparkles, AlertCircle, Wallet } from "lucide-react";
import { api, setStoredToken, User } from "../lib/api";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID";
const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "YOUR_FACEBOOK_APP_ID";

interface AuthPageProps {
  onSuccess: (user: User) => void;
}

export default function AuthPage({ onSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simulated Social Auth Modal state
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [socialProvider, setSocialProvider] = useState<"Google" | "Facebook" | null>(null);
  const [customSocialName, setCustomSocialName] = useState("");
  const [customSocialEmail, setCustomSocialEmail] = useState("");

  // Check URL hash on mount for Google/Facebook redirect callbacks
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      if (hash.includes("id_token=")) {
        const params = new URLSearchParams(hash.substring(1));
        const idToken = params.get("id_token");
        if (idToken) {
          handleGoogleLogin(idToken);
        }
        window.history.replaceState(null, "", window.location.pathname);
      } else if (hash.includes("access_token=")) {
        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get("access_token");
        if (accessToken) {
          handleFacebookLogin(accessToken);
        }
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
  }, []);

  const handleGoogleLogin = async (idToken: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await api.googleLogin(idToken);
      setStoredToken(response.token);
      onSuccess(response.user);
    } catch (err: any) {
      console.error("Google auth error:", err);
      setError(err.message || "Failed to authenticate with Google.");
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookLogin = async (accessToken: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await api.facebookLogin(accessToken);
      setStoredToken(response.token);
      onSuccess(response.user);
    } catch (err: any) {
      console.error("Facebook auth error:", err);
      setError(err.message || "Failed to authenticate with Facebook.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = () => {
    console.log("GOOGLE_CLIENT_ID used:", GOOGLE_CLIENT_ID);
    if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID" && !GOOGLE_CLIENT_ID.includes("dummy")) {
      // Real Google Redirect Flow
      const redirectUri = window.location.origin;
      const scope = "openid email profile";
      const state = Math.random().toString(36).substring(2, 15);
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=id_token&scope=${encodeURIComponent(scope)}&state=${state}&nonce=${state}`;
      console.log("Redirecting to:", googleAuthUrl);
      window.location.href = googleAuthUrl;
    } else {
      // Fallback: Simulator mode for development/testing
      setSocialProvider("Google");
      setShowSocialModal(true);
    }
  };

  const handleFacebookClick = () => {
    console.log("FACEBOOK_APP_ID used:", FACEBOOK_APP_ID);
    if (FACEBOOK_APP_ID && FACEBOOK_APP_ID !== "YOUR_FACEBOOK_APP_ID" && !FACEBOOK_APP_ID.includes("dummy")) {
      // Real Facebook Redirect Flow
      const redirectUri = window.location.origin;
      const state = Math.random().toString(36).substring(2, 15);
      const facebookAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${FACEBOOK_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email,public_profile&state=${state}`;
      console.log("Redirecting to Facebook:", facebookAuthUrl);
      window.location.href = facebookAuthUrl;
    } else {
      // Fallback: Simulator mode for development/testing
      setSocialProvider("Facebook");
      setShowSocialModal(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.login({ email, password });
        setStoredToken(response.token);
        onSuccess(response.user);
      } else {
        if (!name.trim()) {
          throw new Error("Please enter your name");
        }
        const response = await api.register({ name, email, password });
        setStoredToken(response.token);
        onSuccess(response.user);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSelect = async (selectedName: string, selectedEmail: string) => {
    setError(null);
    setLoading(true);
    setShowSocialModal(false);

    try {
      const response = await api.socialLogin({
        name: selectedName,
        email: selectedEmail,
        provider: socialProvider || "Google",
      });
      setStoredToken(response.token);
      onSuccess(response.user);
    } catch (err: any) {
      console.error("Social login error:", err);
      setError(err.message || "Failed to log in with social account.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSocialName.trim() || !customSocialEmail.trim()) return;
    handleSocialSelect(customSocialName.trim(), customSocialEmail.trim());
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 font-sans px-4">
      {/* Soft background ambient glows for light mode */}
      <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] -translate-x-1/2 rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[400px] w-[400px] translate-x-1/2 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {/* Main glassmorphism card container */}
      <div className="relative w-full max-w-[440px] rounded-3xl border border-slate-200/80 bg-white/80 backdrop-blur-xl px-8 py-10 shadow-xl shadow-slate-200/50">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 shadow-md shadow-violet-500/20 mb-4">
            <Wallet className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-800 flex items-center gap-1.5">
            ApexWealth <Sparkles className="h-4 w-4 text-violet-500" />
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            {isLogin ? "Welcome back! Manage your finances dynamically." : "Start tracking your income and expenses instantly."}
          </p>
        </div>

        {/* Social Authentication Options */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={handleGoogleClick}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 py-3 text-xs font-bold text-slate-700 transition-all cursor-pointer shadow-xs"
          >
            {/* Google Logo */}
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.85-2.6 3.03l3.03 2.35c1.77-1.63 2.8-4.04 2.8-7.23z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.03-2.35c-.9.6-2.06.96-3.23.96-2.48 0-4.58-1.67-5.33-3.92l-3.13 2.42C4.19 22.09 7.78 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M6.67 15.8c-.2-.6-.31-1.24-.31-1.9s.11-1.3.31-1.9L3.54 9.58C2.75 11.17 2.3 12.98 2.3 14.9s.45 3.73 1.24 5.32l3.13-2.42z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.78 0 4.19 1.91 3.54 5.08l3.13 2.42c.75-2.25 2.85-3.92 5.33-3.92z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={handleFacebookClick}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 py-3 text-xs font-bold text-slate-700 transition-all cursor-pointer shadow-xs"
          >
            {/* Facebook Logo (Brand Blue) */}
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            <span>Facebook</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex py-2 items-center mb-5">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink mx-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">or continue with email</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Auth Mode Toggle Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200/60 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition-all duration-300 cursor-pointer ${
              isLogin
                ? "bg-violet-600 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition-all duration-300 cursor-pointer ${
              !isLogin
                ? "bg-violet-600 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 mb-6 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl leading-relaxed flex gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Forms */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <UserIcon className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-violet-500 focus:bg-white focus:ring-1 focus:ring-violet-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                placeholder="john.doe@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-violet-500 focus:bg-white focus:ring-1 focus:ring-violet-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-10 py-3 text-sm font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-violet-500 focus:bg-white focus:ring-1 focus:ring-violet-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 disabled:cursor-not-allowed py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/10 transition-all mt-6 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <>
                <span>{isLogin ? "Sign In" : "Get Started"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Account Tip */}
        {isLogin && (
          <div className="mt-6 p-3 rounded-xl border border-slate-100 bg-slate-50 text-center">
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              💡 Demo credentials:<br />
              Email: <span className="text-violet-500 font-bold">john.doe@example.com</span> / Password: <span className="text-violet-500 font-bold">password123</span>
            </p>
          </div>
        )}
      </div>

      {/* Google/Apple simulated popup modal */}
      {showSocialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <span>Sign in with {socialProvider}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowSocialModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3 py-4">
              <p className="text-xs text-slate-500">Select an account to log in to ApexWealth:</p>
              
              {/* Account Options */}
              <button
                type="button"
                onClick={() => handleSocialSelect("Christian John", "christian.john@gmail.com")}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-150 hover:bg-slate-50 text-left transition-colors cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-600 text-xs font-black">
                  CJ
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Christian John</h4>
                  <p className="text-[10px] text-slate-400">christian.john@gmail.com</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSocialSelect("John Doe", "john.doe@example.com")}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-150 hover:bg-slate-50 text-left transition-colors cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 text-xs font-black">
                  JD
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">John Doe (Demo)</h4>
                  <p className="text-[10px] text-slate-400">john.doe@example.com</p>
                </div>
              </button>

              {/* Custom Sign In */}
              <form onSubmit={handleCustomSocialSubmit} className="pt-3 border-t border-slate-100 space-y-2.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Or enter custom account details:</p>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={customSocialName}
                  onChange={(e) => setCustomSocialName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-violet-500"
                />
                <input
                  type="email"
                  required
                  placeholder="your.email@gmail.com"
                  value={customSocialEmail}
                  onChange={(e) => setCustomSocialEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-800 hover:bg-slate-900 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Continue with {socialProvider}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
