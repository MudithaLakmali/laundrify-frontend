"use client";

import React from "react";
import { Order } from "@/lib/types";
import { Package, MapPin, Truck, CreditCard, Star, Clock, AlertCircle } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200/50",
  ACCEPTED: "bg-blue-50 text-blue-700 border-blue-200/50",
  REJECTED: "bg-red-50 text-red-700 border-red-200/50",
  DRIVER_ASSIGNED: "bg-indigo-50 text-indigo-700 border-indigo-200/50",
  PICKED_UP: "bg-purple-50 text-purple-700 border-purple-200/50",
  DELIVERED: "bg-teal-50 text-teal-700 border-teal-200/50",
  REVIEWED: "bg-cyan-50 text-cyan-700 border-cyan-200/50",
  SERVICE_COMPLETED: "bg-amber-100 text-amber-900 border-amber-300 shadow-sm shadow-amber-100 animate-pulse",
  RECEIPT_UPLOADED: "bg-orange-50 text-orange-700 border-orange-200/50",
  READY_FOR_DELIVERY: "bg-emerald-50 text-emerald-700 border-emerald-200/50",
  DELIVERY_ASSIGNED: "bg-teal-50 text-teal-700 border-teal-200/50",
  DELIVERED_TO_CUSTOMER: "bg-emerald-100 text-emerald-900 border-emerald-300 shadow-sm shadow-emerald-100 animate-bounce",
  COMPLETED: "bg-green-50 text-green-700 border-green-200/50",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-200/50",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending Approval",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  DRIVER_ASSIGNED: "Courier Assigned",
  PICKED_UP: "Picked Up by Courier",
  DELIVERED: "Delivered to Laundry",
  REVIEWED: "Priced & Reviewed",
  SERVICE_COMPLETED: "Service Completed",
  RECEIPT_UPLOADED: "Receipt Uploaded",
  READY_FOR_DELIVERY: "Ready for return",
  DELIVERY_ASSIGNED: "Courier returning",
  DELIVERED_TO_CUSTOMER: "Delivered! Rate Us",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

function getMiniStepIndex(status: string): number {
  if (status === "PENDING" || status === "ACCEPTED" || status === "DRIVER_ASSIGNED") return 1;
  if (status === "PICKED_UP" || status === "DELIVERED" || status === "REVIEWED") return 2;
  if (status === "SERVICE_COMPLETED") return 3;
  if (status === "RECEIPT_UPLOADED" || status === "READY_FOR_DELIVERY" || status === "DELIVERY_ASSIGNED") return 4;
  if (status === "DELIVERED_TO_CUSTOMER" || status === "COMPLETED") return 5;
  return 0; // rejected/cancelled
}

export default function OrderCard({
  order,
  onOpen,
}: {
  order: Order;
  onOpen: (order: Order) => void;
}) {
  const total = order.totalPrice ?? order.estimatedCost ?? 0;
  const statusColor = STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600 border-gray-200";
  const statusLabel = STATUS_LABELS[order.status] || order.status.replace(/_/g, " ");

  const activeStep = getMiniStepIndex(order.status);
  const isTerminal = order.status === "REJECTED" || order.status === "CANCELLED";

  return (
    <div
      className="border border-[#104a5f]/10 rounded-2xl p-5 hover:shadow-xl transition-all duration-300 cursor-pointer bg-white/90 hover:bg-white hover:border-[#104a5f]/30 flex flex-col justify-between"
      onClick={() => onOpen(order)}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
              <Package className="w-4 h-4" />
            </div>
            <p className="font-extrabold text-[#104a5f] text-sm">Order #{order.orderId.slice(-8)}</p>
          </div>
          
          <div className="mt-2 text-xs text-gray-600 font-medium">
            {order.items.length} item{order.items.length !== 1 ? "s" : ""} • {order.serviceType || "Standard"}
          </div>

          <div className="mt-2 space-y-1">
            {order.laundryName && (
              <p className="text-[10px] text-gray-500 flex items-center gap-1 font-semibold">
                <span>🏪</span> {order.laundryName}
              </p>
            )}
            {order.pickupAddress && (
              <p className="text-[10px] text-gray-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 flex-shrink-0 text-gray-400" />
                <span className="truncate">{order.pickupAddress}</span>
              </p>
            )}
            {order.driverName && (
              <p className="text-[10px] text-gray-500 flex items-center gap-1 font-semibold">
                <Truck className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                <span>{order.driverName} (Courier)</span>
              </p>
            )}
          </div>
          
          <p className="text-[9px] text-gray-400 mt-2 font-medium">
            {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
          </p>
        </div>

        <div className="text-right flex flex-col items-end gap-3 flex-shrink-0">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColor}`}>
            {statusLabel}
          </span>
          {total > 0 && (
            <div>
              <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Total Due</p>
              <p className="font-black text-[#104a5f] text-sm">LKR {total.toFixed(2)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Mini Progress Timeline */}
      {!isTerminal && activeStep > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100/70">
          <div className="flex items-center justify-between gap-0.5">
            {[
              { label: "Booked", step: 1 },
              { label: "Shop", step: 2 },
              { label: "Bill", step: 3 },
              { label: "Return", step: 4 },
              { label: "Completed", step: 5 },
            ].map((item, i) => (
              <React.Fragment key={item.step}>
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold transition-all duration-300 ${
                      item.step <= activeStep
                        ? "bg-[#104a5f] text-white shadow-sm ring-2 ring-[#104a5f]/15"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {item.step < activeStep ? "✓" : item.step}
                  </div>
                  <span className={`text-[8px] mt-1 font-bold ${item.step === activeStep ? "text-[#104a5f] scale-105" : "text-gray-400"}`}>
                    {item.label}
                  </span>
                </div>
                {i < 4 && (
                  <div className={`h-0.5 flex-1 rounded transition-all duration-300 -mt-3.5 ${item.step < activeStep ? "bg-[#104a5f]" : "bg-gray-100"}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Action Needed Prompts */}
      {order.status === "SERVICE_COMPLETED" && (
        <div className="mt-3 flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-3 py-2 rounded-xl shadow-sm">
          <CreditCard className="w-3.5 h-3.5 text-amber-600" />
          <span>Pay Bill & Upload Receipt</span>
        </div>
      )}

      {order.status === "DELIVERED_TO_CUSTOMER" && (
        <div className="mt-3 flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold px-3 py-2 rounded-xl shadow-sm">
          <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
          <span>Leave a Star Rating & Review!</span>
        </div>
      )}
    </div>
  );
}
