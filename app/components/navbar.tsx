"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";
import { getDashboardPathByRole } from "@/lib/auth";

export default function Navbar() {
  const router = useRouter();
  const authContext = useContext(AuthContext);

  const user = authContext?.user ?? null;
  const isAuthenticated = authContext?.isAuthenticated ?? false;
  const isHydrated = authContext?.isHydrated ?? false;
  const logout = authContext?.logout ?? (() => {});

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="bg-[#102D1F] text-white py-4 px-6 flex justify-between items-center fixed w-full top-0 z-50">
      <Link href="/" className="text-2xl font-bold font-[Changa_One]">
        Laundrify
      </Link>
      <div className="flex items-center gap-4">
        {isAuthenticated && user ? (
          <>
            <Link
              href={getDashboardPathByRole(user.role)}
              className="text-sm hover:underline"
            >
              Dashboard
            </Link>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{user.name}</span>
              <span className="text-gray-300">({user.role})</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition text-sm font-medium"
            >
              Logout
            </button>
          </>
        ) : isHydrated ? (
          <>
            <Link href="/login" className="hover:underline">
              Login
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-white text-[#102D1F] rounded-md hover:opacity-90 transition"
            >
              Sign Up
            </Link>
          </>
        ) : null}
      </div>
    </nav>
  );
}
