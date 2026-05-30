"use client";

import Navbar from "@/app/components/navbar";
import { Shield, User } from "lucide-react";
import { useRequireAuth } from "@/lib/hooks";

export default function AdminDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["ADMIN"]);

  if (!isHydrated || !isAuthorized || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#104a5f]" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 pt-24 px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-8">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-7 h-7 text-[#104a5f]" />
            <h1 className="text-3xl font-bold text-[#104a5f]">Admin Dashboard</h1>
          </div>
          <p className="text-gray-600 mb-6">You are authenticated as an administrator.</p>

          <div className="bg-gray-50 rounded-lg p-4 border">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-4 h-4" />
              <span className="font-medium">{user.name}</span>
              <span>({user.email})</span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
