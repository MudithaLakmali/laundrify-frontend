"use client";

import React from "react";
import { Order } from "@/lib/types";

export default function OrderDetailsModal({
  order,
  onClose,
}: {
  order: Order | null;
  onClose: () => void;
}) {
  if (!order) return null;
  const total = order.totalPrice ?? order.estimatedCost ?? 0;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Order Details</h3>
          <button onClick={onClose} className="text-gray-600">Close</button>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-gray-600">Order ID: {order.orderId}</p>
          <p className="text-sm text-gray-600">Status: {order.status.replace(/_/g, " ")}</p>
          <p className="text-sm text-gray-600">Payment: {order.paymentStatus ?? "PENDING"}</p>
          <p className="text-sm text-gray-600">Total: ${total.toFixed(2)}</p>

          <div>
            <h4 className="font-medium">Items</h4>
            <ul className="list-disc pl-5 mt-2 text-sm text-gray-700">
              {order.items.map((it) => (
                <li key={it.itemId || `${it.service || it.description}-${it.quantity}`}>
                  {it.service || it.description || "Laundry service"} — {it.quantity} × ${it.price ?? 0}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
