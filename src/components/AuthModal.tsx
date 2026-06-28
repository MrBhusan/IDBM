/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from "react";
import { X, Lock, Mail, User, ShieldAlert, CheckCircle } from "lucide-react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase.ts";
import { User as UserType } from "../types.ts";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserType) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validation
    if (activeTab === "register") {
      if (!username || !email || !password || !confirmPassword) {
        setErrorMsg("All fields are strictly required.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.");
        return;
      }
    } else {
      if (!email || !password) {
        setErrorMsg("Enter both your Username/Email and password.");
        return;
      }
    }

    setLoading(true);

    try {
      if (activeTab === "register") {
        // 1. Create user in Firebase Authentication
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);

        // 2. Set the display name on the Firebase profile
        await updateProfile(credential.user, { displayName: username.trim() });

        // 3. Sync Firebase user to local DB to enable favorites/watchlist/history
        const syncResponse = await fetch("/api/auth/firebase-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: credential.user.uid,
            username: username.trim(),
            email: email.trim(),
          }),
        });
        const syncData = await syncResponse.json();
        if (!syncResponse.ok) {
          throw new Error(syncData.error || "Account sync failed.");
        }

        setLoading(false);
        setSuccessMsg("Account successfully created! Redirecting to login tab...");
        // Auto transition to login
        setTimeout(() => {
          setActiveTab("login");
          setEmail(email);
          setPassword("");
          setSuccessMsg(null);
        }, 1500);

      } else {
        // 1. Sign in via Firebase Authentication
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password);

        // 2. Sync Firebase user to local DB (creates record if first login)
        const syncResponse = await fetch("/api/auth/firebase-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: credential.user.uid,
            username: credential.user.displayName || email.trim().split("@")[0],
            email: credential.user.email,
          }),
        });
        const syncData = await syncResponse.json();
        if (!syncResponse.ok) {
          throw new Error(syncData.error || "Authentication sync failed.");
        }

        setLoading(false);
        onAuthSuccess(syncData.user);
        onClose();
        // Clear fields
        setUsername("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (err: any) {
      setLoading(false);
      // Translate Firebase error codes to human-readable messages
      const code = err?.code || "";
      if (code === "auth/email-already-in-use") {
        setErrorMsg("An account with this email already exists. Please sign in instead.");
      } else if (code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setErrorMsg("Invalid email or password. Please try again.");
      } else if (code === "auth/too-many-requests") {
        setErrorMsg("Too many failed attempts. Please try again later.");
      } else if (code === "auth/weak-password") {
        setErrorMsg("Password must be at least 6 characters long.");
      } else {
        setErrorMsg(err.message || "Something went wrong.");
      }
    }
  };

  return (
    <div
      id="auth-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
    >
      <div 
        id="auth-modal-box"
        className="relative bg-zinc-950 border border-white/10 w-full max-w-md rounded-xl p-6 md:p-8 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors cursor-pointer p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Heading */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-sans font-black tracking-tight text-white uppercase">
            {activeTab === "login" ? "Sign In" : "Register"}
          </h2>
          <p className="text-xs text-zinc-500 font-medium mt-1">
            {activeTab === "login" ? "Welcome back to IMDb Recommendations" : "Unlock custom watchlist, metrics, and AI recommendations"}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-black p-1 rounded-lg border border-white/5 mb-6">
          <button
            onClick={() => {
              setActiveTab("login");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded transition-all duration-200 ${
              activeTab === "login"
                ? "bg-[#F5C518] text-black shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setActiveTab("register");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded transition-all duration-200 ${
              activeTab === "register"
                ? "bg-[#F5C518] text-black shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div className="flex items-center space-x-2 bg-[#F5C518]/10 border border-[#F5C518]/20 text-red-400 px-4 py-3 rounded text-xs mb-4">
            <ShieldAlert className="w-4 h-4 text-[#F5C518] flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center space-x-2 bg-emerald-650/10 border border-emerald-550/25 text-emerald-400 px-4 py-3 rounded text-xs mb-4">
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Interactive Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {activeTab === "register" && (
            <div className="space-y-1 text-left">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block pl-1">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-zinc-500" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. jonedoe99"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black border border-white/5 rounded pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-[#F5C518] transition-colors"
                />
              </div>
            </div>
          )}

          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block pl-1">
              {activeTab === "register" ? "Email Address" : "Username or Email"}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="w-4 h-4 text-zinc-500" />
              </span>
              <input
                type="text"
                placeholder={activeTab === "register" ? "name@example.com" : "admin or email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black border border-white/5 rounded pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-[#F5C518] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block pl-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="w-4 h-4 text-zinc-500" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black border border-white/5 rounded pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-[#F5C518] transition-colors"
              />
            </div>
          </div>

          {activeTab === "register" && (
            <div className="space-y-1 text-left">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block pl-1">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-zinc-500" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-black border border-white/5 rounded pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-[#F5C518] transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F5C518] hover:bg-[#E2B30F] disabled:bg-zinc-800 text-black text-xs font-bold py-2.5 rounded shadow-lg hover:shadow-yellow-900/10 transition-all active:scale-95 duration-200 mt-2 cursor-pointer flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>{activeTab === "login" ? "Sign In" : "Create Account"}</span>
            )}
          </button>

        </form>

        {/* Account Info Helper */}
        <div className="mt-6 bg-black rounded p-3.5 border border-white/5 text-left">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Getting Started</p>
          <div className="space-y-1 text-[11px] text-zinc-400">
            <p>🔑 <span className="font-semibold text-white">New User:</span> Create an account with any email instantly!</p>
            <p>🔒 <span className="font-semibold text-white">Returning User:</span> Sign in with your registered email and password.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
