/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from "react";
import { Lock, Mail, User, ShieldAlert, CheckCircle, Sparkles, Heart, BarChart2, Tv } from "lucide-react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase.ts";
import { User as UserType } from "../types.ts";

interface AuthGateProps {
  onAuthSuccess: (user: UserType) => void;
}

export default function AuthGate({ onAuthSuccess }: AuthGateProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validation
    if (activeTab === "register") {
      if (!username.trim() || !email.trim() || !password || !confirmPassword) {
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
      if (!email.trim() || !password) {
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
        setSuccessMsg("Account successfully created! Redirecting to sign-in tab...");

        // Auto transition to login
        setTimeout(() => {
          setActiveTab("login");
          setEmail(email.trim());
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
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 md:p-8 font-sans" id="auth-gate-container">
      <div className="w-full max-w-5xl bg-white border border-zinc-200 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
        
        {/* Left Side: Features Showcase (Decorative & Marketing) */}
        <div className="md:col-span-6 bg-gradient-to-br from-red-700 via-red-650 to-zinc-900 p-8 md:p-12 flex flex-col justify-between text-white relative overflow-hidden">
          {/* Subtle pattern overlays */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)] pointer-events-none" />
          
          <div className="space-y-8 z-10">
            {/* Logo brand */}
            <div className="flex items-center space-x-3">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg" 
                alt="IMDb Logo" 
                className="h-10 rounded shadow-md" 
                referrerPolicy="no-referrer"
              />
              <span className="font-sans font-black text-xl tracking-wider uppercase">
                IMDb recommendation
              </span>
            </div>

            {/* Cinematic Pitch */}
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-sans font-black uppercase tracking-tight leading-tight">
                Your Ultimate Cinematic Gateway
              </h1>
              <p className="text-sm text-red-100 leading-relaxed max-w-md">
                Sign in to search, filter, analyze, and discover masterpieces from the curated movie databases using our high-precision AI semantic match filters.
              </p>
            </div>

            {/* Feature lists */}
            <div className="space-y-4 pt-4">
              <div className="flex items-start space-x-3.5">
                <div className="p-2 bg-white/10 rounded-lg flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wide">AI Recommendation similarity</h3>
                  <p className="text-xs text-red-100 mt-0.5">Type natural descriptions to instantly map similarity vectors from movie plot details.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="p-2 bg-white/10 rounded-lg flex-shrink-0">
                  <Heart className="w-5 h-5 text-red-300 fill-red-300/30" />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wide">Personal Watch queues</h3>
                  <p className="text-xs text-red-100 mt-0.5">Maintain custom favorites and dynamic bookmarks for planned movie sessions.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="p-2 bg-white/10 rounded-lg flex-shrink-0">
                  <BarChart2 className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wide">Insightful metrics Dashboard</h3>
                  <p className="text-xs text-red-100 mt-0.5">Explore visual charts representing rating density groups, decades, and distributions.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="z-10 mt-8 pt-6 border-t border-white/10 text-[10.5px] text-red-200 font-mono flex items-center justify-between">
            <span>TF-IDF Vector Space Analysis</span>
            <span>v2.4.0 Live</span>
          </div>
        </div>

        {/* Right Side: Interactive Authentication Form */}
        <div className="md:col-span-6 p-8 md:p-12 flex flex-col justify-center bg-white">
          
          <div className="max-w-md w-full mx-auto space-y-6">
            
            {/* Heading */}
            <div className="text-left space-y-1">
              <h2 className="text-2xl font-sans font-black tracking-tight text-zinc-900 uppercase">
                {activeTab === "login" ? "Sign In" : "Create Account"}
              </h2>
              <p className="text-xs text-zinc-500 font-medium">
                {activeTab === "login" 
                  ? "Enter your credentials to use the product" 
                  : "Fill in the parameters below to configure your account"}
              </p>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200">
              <button
                onClick={() => {
                  setActiveTab("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition-all duration-200 cursor-pointer ${
                  activeTab === "login"
                    ? "bg-red-600 text-white shadow"
                    : "text-zinc-650 hover:text-zinc-950"
                }`}
                id="btn-gate-tab-login"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setActiveTab("register");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition-all duration-200 cursor-pointer ${
                  activeTab === "register"
                    ? "bg-red-600 text-white shadow"
                    : "text-zinc-650 hover:text-zinc-950"
                }`}
                id="btn-gate-tab-register"
              >
                Create Account
              </button>
            </div>

            {/* Status Notifications */}
            {errorMsg && (
              <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-650 px-4 py-3 rounded-lg text-xs" id="gate-error-banner">
                <ShieldAlert className="w-4.5 h-4.5 text-red-600 flex-shrink-0" />
                <span className="font-semibold">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-xs" id="gate-success-banner">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0" />
                <span className="font-semibold">{successMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              
              {activeTab === "register" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block pl-1">
                    Username
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="w-4.5 h-4.5 text-zinc-400" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. cinemafan99"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-4 py-2.5 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-red-650 focus:bg-white font-semibold transition-colors"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block pl-1">
                  {activeTab === "register" ? "Email Address" : "Username or Email"}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-4.5 h-4.5 text-zinc-400" />
                  </span>
                  <input
                    type="text"
                    placeholder={activeTab === "register" ? "name@example.com" : "admin or registered email"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-4 py-2.5 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-red-650 focus:bg-white font-semibold transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block pl-1">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="w-4.5 h-4.5 text-zinc-400" />
                  </span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-4 py-2.5 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-red-650 focus:bg-white font-semibold transition-colors"
                    required
                  />
                </div>
              </div>

              {activeTab === "register" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block pl-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="w-4.5 h-4.5 text-zinc-400" />
                    </span>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-4 py-2.5 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-red-650 focus:bg-white font-semibold transition-colors"
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-bold py-3 rounded-lg shadow-md hover:shadow-red-600/15 transition-all duration-200 cursor-pointer flex items-center justify-center space-x-2 mt-4"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating Entry...</span>
                  </>
                ) : (
                  <span>{activeTab === "login" ? "Enter Product" : "Create Account"}</span>
                )}
              </button>

            </form>

            {/* Account Info helper */}
            <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 text-left">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5 pl-0.5">Getting Started</p>
              <div className="space-y-1 text-[11px] text-zinc-600 font-semibold pl-0.5">
                <p>🔑 <span className="text-zinc-800 font-bold">New User:</span> Switch to "Create Account" and register with any email address instantly!</p>
                <p>🔒 <span className="text-zinc-800 font-bold">Returning User:</span> Sign in with your registered email and password.</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
