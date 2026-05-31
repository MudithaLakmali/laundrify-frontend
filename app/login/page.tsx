"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import { AUTH_BASE_URL, getDashboardPathByRole, parseAuthResponse, toUserFromAuth } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";
import { AuthResponse } from "@/lib/types";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login, user, isAuthenticated, isHydrated } = useAuth();

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    if (isAuthenticated && user?.role) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isAuthenticated, isHydrated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const response = await fetch(`${AUTH_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await parseAuthResponse(response);
      setStatus(data);

      if (data.success && data.token && data.role && data.userId) {
        const sessionUser = toUserFromAuth(data);
        if (!sessionUser) {
          throw new Error("Invalid login response: missing user details.");
        }
        login(sessionUser, data.token, data.refreshToken);
        router.replace(getDashboardPathByRole(data.role));
      } else if (!data.success && data.message && data.message.includes("pending administrative approval")) {
        let role = "PROVIDER";
        if (data.message.toLowerCase().includes("laundry")) role = "LAUNDRY";
        if (data.message.toLowerCase().includes("driver")) role = "DRIVER";
        router.push(`/pending-approval?role=${role}`);
      }
    } catch (error) {
      setStatus({
        token: null,
        refreshToken: null,
        message: error instanceof Error ? error.message : "Unexpected error",
        success: false,
        userId: null,
        email: null,
        name: null,
        role: null,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center bg-[#B1CBC9] text-[#102D1F] py-20">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
          <h1 className="text-3xl font-bold mb-6 text-center font-[Changa_One]">Login</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 transition disabled:opacity-70"
              disabled={loading}
            >
              {loading ? "Logging In..." : "Login"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm">
            Don't have an account?{" "}
            <a href="/signup" className="text-[#143F62] hover:underline">
              Sign up
            </a>
          </p>
          {status && (
            <div className={`mt-4 text-sm ${status.success ? "text-green-700" : "text-red-700"}`}>
              <p className="font-semibold">{status.message}</p>
              {status.role && <p>Role: {status.role}</p>}
            </div>
          )}
        </div>
      </main>
    </>
  );
}