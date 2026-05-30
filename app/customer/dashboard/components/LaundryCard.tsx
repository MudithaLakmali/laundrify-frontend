"use client";

import React from "react";
import { LaundryProfile } from "@/lib/types";

export default function LaundryCard({
  laundry,
  onOrder,
}: {
  laundry: LaundryProfile;
  onOrder: (laundry: LaundryProfile) => void;
}) {
  const rating = laundry.averageRating ?? laundry.rating ?? 0;

  return (
    <div className="border rounded-lg p-4 hover:shadow-lg transition bg-white">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-[#104a5f]">{laundry.laundryName}</p>
          <p className="text-xs text-gray-600">{laundry.address}</p>
          <p className="text-xs mt-1">★ {rating.toFixed(1)}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={() => onOrder(laundry)}
            className="px-3 py-1 bg-[#104a5f] text-white rounded-md text-sm"
          >
            Order
          </button>
        </div>
      </div>
    </div>
  );
}
