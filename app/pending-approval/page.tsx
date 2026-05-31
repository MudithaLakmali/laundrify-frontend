"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../components/navbar";
import { Clock, ShieldAlert, CheckCircle, ArrowLeft, Mail, RefreshCw } from "lucide-react";

function PendingApprovalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "PROVIDER";

  return (
    <div className="bg-white/80 backdrop-blur-md p-8 md:p-10 rounded-3xl border border-slate-100 shadow-xl w-full max-w-lg text-center space-y-6 transition-all">
      {/* Icon Graphic */}
      <div className="mx-auto w-20 h-20 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 relative">
        <Clock className="w-10 h-10 animate-pulse" />
        <span className="absolute bottom-1 right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-white animate-ping" />
      </div>

      {/* Heading */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#104a5f]">Registration Under Review</h1>
        <p className="text-xs uppercase tracking-widest font-bold text-amber-600 font-mono">
          Pending Admin Approval • {role} Account
        </p>
      </div>

      {/* Copy */}
      <div className="text-slate-600 text-sm leading-relaxed space-y-3 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
        <p>
          Thank you for signing up with <strong>Laundryfy</strong>!
        </p>
        <p>
          Our administration team is currently reviewing your registration details, vehicles, and credentials. We verify all files to ensure service quality.
        </p>
        <p className="text-xs text-slate-400">
          This review typically takes less than 24 hours. You will receive access as soon as your account is approved.
        </p>
      </div>

      {/* Contact and Support info */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 bg-slate-100/40 py-2.5 px-4 rounded-xl border border-slate-200/50">
        <Mail className="w-4 h-4 text-[#104a5f]" />
        <span>Need support? Contact us at <strong className="text-[#104a5f]">support@laundryfy.com</strong></span>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={() => router.push("/")}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#104a5f] bg-[#104a5f]/5 rounded-xl hover:bg-[#104a5f]/10 transition-all border border-[#104a5f]/10"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <button
          onClick={() => router.push("/login")}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#104a5f] rounded-xl hover:opacity-90 shadow-sm transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Check Status / Login
        </button>
      </div>
    </div>
  );
}

export default function PendingApproval() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center bg-slate-50/40 py-24 px-4">
        <Suspense fallback={
          <div className="bg-white/80 backdrop-blur-md p-10 rounded-3xl border border-slate-100 shadow-xl w-full max-w-lg text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#104a5f] mx-auto" />
          </div>
        }>
          <PendingApprovalContent />
        </Suspense>
      </main>
    </>
  );
}
