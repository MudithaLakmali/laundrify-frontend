"use client";

import React from "react";
import { Order } from "@/lib/types";

export default function OrderCard({
  order,
  onOpen,
}: {
  order: Order;
  onOpen: (order: Order) => void;
}) {
  const total = order.totalPrice ?? order.estimatedCost ?? 0;

  return (
    <div className="border rounded-lg p-4 hover:shadow-lg transition cursor-pointer bg-white" onClick={() => onOpen(order)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-[#104a5f]">Order #{order.orderId.slice(-8)}</p>
          <p className="text-sm text-gray-600">{order.items.length} items • {order.paymentStatus ?? "PENDING"}</p>
          <p className="text-xs text-gray-500">{order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-[#104a5f]">${total.toFixed(2)}</p>
          <p className="text-sm text-gray-600 capitalize">{order.status.replace(/_/g, " ")}</p>
        </div>
      </div>
    </div>
  );
}
