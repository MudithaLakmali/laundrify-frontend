"use client";

import React from "react";
import { LaundryProfile } from "@/lib/types";
import { MapPin, Clock, Star, Sparkles, Building2, ShieldCheck } from "lucide-react";
import Link from "next/link";

const getLogoUrl = (logoPath?: string) => {
  if (!logoPath) return null;
  const normalized = logoPath.replace(/\\/g, "/");
  const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";
  return `${base}/${normalized}`;
};

export default function LaundryCard({
  laundry,
  onOrder,
}: {
  laundry: LaundryProfile;
  onOrder: (laundry: LaundryProfile) => void;
}) {
  const rating = laundry.averageRating ?? laundry.rating ?? 0;
  const services = laundry.servicesOffered?.split(",").map((s) => s.trim()).filter(Boolean) || [];
  const logoUrl = getLogoUrl(laundry.logoPath || laundry.logo);

  return (
    <div className="group border border-[#104a5f]/10 rounded-2xl p-5 hover:shadow-xl transition-all duration-300 bg-white/95 backdrop-blur-md hover:border-[#104a5f]/30 flex flex-col justify-between h-full">
      <Link
        href={`/customer/laundry/${laundry.laundryId || laundry.id}`}
        className="block cursor-pointer space-y-4"
      >
        <div className="flex items-start gap-4">
          {/* Logo / Fallback Avatar */}
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${laundry.laundryName} logo`}
              className="w-16 h-16 rounded-2xl object-cover shadow-sm border border-gray-100 flex-shrink-0 bg-gray-50 group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                // Fallback if image fails to load
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#104a5f]/10 to-[#1a6b8a]/10 flex items-center justify-center flex-shrink-0 text-[#104a5f] border border-[#104a5f]/10 group-hover:scale-105 transition-transform duration-300">
              <Building2 className="w-7 h-7" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-extrabold text-[#104a5f] text-base truncate group-hover:text-[#1a6b8a] transition-colors">
                {laundry.laundryName}
              </h4>
              <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full font-bold border border-emerald-100 flex items-center gap-0.5">
                <ShieldCheck className="w-2.5 h-2.5" /> Verified
              </span>
            </div>

            <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-1 font-medium">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
              <span className="truncate">
                {[laundry.address, laundry.city].filter(Boolean).join(", ")}
              </span>
            </p>

            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <div className="text-xs flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100/50">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{rating > 0 ? rating.toFixed(1) : "New"}</span>
                {laundry.totalRatings ? (
                  <span className="text-[10px] text-gray-400 font-medium">({laundry.totalRatings})</span>
                ) : null}
              </div>

              {laundry.openingHours && laundry.closingHours && (
                <div className="text-[10px] flex items-center gap-1 text-gray-500 font-semibold bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>
                    {laundry.openingHours} - {laundry.closingHours}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Services List */}
        {services.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {services.slice(0, 3).map((s) => (
              <span
                key={s}
                className="text-[9px] px-2.5 py-1 bg-[#104a5f]/5 text-[#104a5f] rounded-lg font-bold border border-[#104a5f]/5 flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-[#104a5f]/80" />
                {s}
              </span>
            ))}
            {services.length > 3 && (
              <span className="text-[9px] px-2 py-1 bg-gray-50 text-gray-400 rounded-lg border font-semibold">
                +{services.length - 3} more
              </span>
            )}
          </div>
        )}
      </Link>

      <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOrder(laundry);
          }}
          className="w-full py-2 bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] text-white rounded-xl text-xs font-bold shadow hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span>Request Service</span>
        </button>
      </div>
    </div>
  );
}
