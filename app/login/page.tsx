"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError("Invalid email or password");
    else router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900">
      <div className="bg-white/95 backdrop-blur p-10 rounded-3xl shadow-2xl w-[420px] border border-white/20">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-lg mb-3">
            <span className="text-white text-2xl font-black tracking-tight">FA</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">FP&A System</h1>
          <p className="text-sm text-slate-500">Financial Planning & Analysis</p>
        </div>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}
        <label className="text-xs font-semibold text-slate-600 uppercase">Email</label>
        <input
          className="w-full p-3 border border-slate-200 rounded-lg mb-4 mt-1 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="demo@fpna.com"
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="text-xs font-semibold text-slate-600 uppercase">Password</label>
        <input
          type="password"
          className="w-full p-3 border border-slate-200 rounded-lg mb-6 mt-1 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="••••••••"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleLogin}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition"
        >
          Sign In
        </button>
        <p className="text-xs text-center text-slate-400 mt-6">© 2026 FP&A Automation System</p>
      </div>
    </div>
  );
}