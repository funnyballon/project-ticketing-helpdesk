/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Lock, Eye, EyeOff, ShieldCheck, ShieldAlert, KeyRound } from "lucide-react";

interface AuthModalProps {
  onAuthenticated: (token: string) => void;
  isOpen: boolean;
}

export default function AuthModal({ onAuthenticated, isOpen }: AuthModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        // Save to state/storage
        sessionStorage.setItem("dashboard_auth_token", data.token);
        onAuthenticated(data.token);
      } else {
        setError(data.error || "Password salah. Silakan coba lagi.");
        // Ripple phone feedback effect
        if (navigator.vibrate) {
          navigator.vibrate(100);
        }
      }
    } catch (err) {
      setError("Gagal terhubung ke server autentikasi.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickKeypad = (num: string) => {
    setError(null);
    if (num === "CLEAR") {
      setPassword("");
    } else if (num === "BACK") {
      setPassword(prev => prev.slice(0, -1));
    } else {
      setPassword(prev => prev + num);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div 
        id="auth-modal-card"
        className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-2xl transition-all duration-300"
      >
        <div className="relative p-6 pt-10 text-center bg-gradient-to-b from-blue-50/50 to-transparent dark:from-slate-800/20">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Akses Terproteksi
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Masukkan sandi otentikasi sistem untuk memuat dan menyinkronkan data Google Sheets secara real-time.
          </p>
          <div className="mt-2 px-3 py-1 inline-flex text-xs font-mono rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            Tips: Gunakan sandi default "admin"
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Kunci Passphrase
              </label>
              <div id="password-input-group" className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setError(null);
                    setPassword(e.target.value);
                  }}
                  placeholder="Masukkan sandi..."
                  autoComplete="current-password"
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 text-sm rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick Touch Keypad for mobile screens */}
            <div id="mobile-keypad" className="grid grid-cols-4 gap-2 pt-2">
              {["1", "2", "3", "CLEAR", "4", "5", "6", "0", "7", "8", "9", "BACK"].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickKeypad(key)}
                  className={`py-3 text-sm font-semibold rounded-xl text-center active:bg-blue-500 active:text-white transition-all ${
                    key === "CLEAR" 
                      ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 col-span-1"
                      : key === "BACK"
                      ? "bg-red-500/10 text-red-600 hover:bg-red-500/20 col-span-1"
                      : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full flex items-center justify-center gap-2 mt-4 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none active:scale-95 transition-all text-base"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-5 h-5" />
                  Buka Dasbor
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
