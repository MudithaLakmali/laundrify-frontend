"use client";

import React, { useState, useEffect } from "react";
import { Order, DriverProfile } from "@/lib/types";
import { X, Package, MapPin, Truck, Scale, CheckCircle2, Clock, CircleDot, Star, Copy, Check, Info, Phone, Upload, ImageIcon } from "lucide-react";
import { useOrderApi, useProfileApi } from "@/lib/hooks";
import { toast } from "react-toastify";

const STEPS = [
  { key: "PENDING", label: "Pending", icon: Clock },
  { key: "ACCEPTED", label: "Accepted", icon: CheckCircle2 },
  { key: "PICKED_UP", label: "Picked Up", icon: Package },
  { key: "DELIVERED", label: "At Laundry", icon: MapPin },
  { key: "SERVICE_COMPLETED", label: "Completed", icon: CheckCircle2 },
  { key: "RECEIPT_UPLOADED", label: "Receipt Sent", icon: Clock },
  { key: "DELIVERED_TO_CUSTOMER", label: "Delivered", icon: CheckCircle2 },
  { key: "COMPLETED", label: "Rated", icon: CheckCircle2 },
];

function getStepIndex(status: string): number {
  if (status === "REJECTED" || status === "CANCELLED") return -1;

  let activeStatus = status;
  if (status === "DRIVER_ASSIGNED") activeStatus = "ACCEPTED";
  if (status === "REVIEWED") activeStatus = "DELIVERED";
  if (status === "READY_FOR_DELIVERY" || status === "DELIVERY_ASSIGNED") activeStatus = "RECEIPT_UPLOADED";

  const idx = STEPS.findIndex((s) => s.key === activeStatus);
  return idx >= 0 ? idx : 0;
}

export default function OrderDetailsModal({
  order,
  onClose,
  onAction,
}: {
  order: Order | null;
  onClose: () => void;
  onAction?: () => void;
}) {
  const { uploadReceipt, rateLaundry, rateDriver } = useOrderApi();
  const { getDriverProfileById } = useProfileApi();

  // Receipt upload state
  const [receiptRef, setReceiptRef] = useState("");
  const [receiptNotes, setReceiptNotes] = useState("");
  const [receiptImage, setReceiptImage] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);

  // Laundry rating state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewImage, setReviewImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Driver rating state
  const [driverRatingVal, setDriverRatingVal] = useState(5);
  const [driverReviewText, setDriverReviewText] = useState("");
  const [driverRated, setDriverRated] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const [driver, setDriver] = useState<DriverProfile | null>(null);

  useEffect(() => {
    const driverId = order?.driverId;
    if (!driverId) {
      setDriver(null);
      return;
    }

    const fetchDriver = async () => {
      try {
        const d = await getDriverProfileById(driverId);
        setDriver(d);
      } catch (err) {
        console.error("Failed to load courier details:", err);
      }
    };
    fetchDriver();
  }, [order?.driverId]);

  // Reset driver rated state when order changes
  useEffect(() => {
    if (order?.driverRating && order.driverRating > 0) {
      setDriverRated(true);
    } else {
      setDriverRated(false);
    }
  }, [order?.orderId, order?.driverRating]);

  const getMediaUrl = (path?: string) => {
    if (!path) return null;
    const normalized = path.replace(/\\/g, "/");
    const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";
    return `${base}/${normalized}`;
  };

  if (!order) return null;
  const total = order.totalPrice ?? order.estimatedCost ?? 0;
  const currentStep = getStepIndex(order.status);
  const isTerminal = order.status === "REJECTED" || order.status === "CANCELLED";

  const handleCopyBank = () => {
    navigator.clipboard.writeText("1234567");
    setCopied(true);
    toast.info("Bank account number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUploadReceiptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptRef.trim()) return;
    setSubmitting(true);
    try {
      await uploadReceipt(order.orderId, receiptRef, receiptNotes, receiptImage || undefined);
      toast.success("Payment receipt submitted for verification!");
      if (onAction) onAction();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRateLaundrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setSubmitting(true);
    try {
      await rateLaundry(order.orderId, rating, reviewText, reviewImage || undefined);
      toast.success("Thank you for your rating & review!");
      if (onAction) onAction();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRateDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverReviewText.trim()) return;
    setSubmitting(true);
    try {
      await rateDriver(order.orderId, driverRatingVal, driverReviewText);
      toast.success("Thank you for rating the driver!");
      setDriverRated(true);
      if (onAction) onAction();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100/50 flex flex-col scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-md rounded-t-2xl z-10">
          <div>
            <h3 className="text-xl font-black text-[#104a5f] font-[Changa_One]">Order Details</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">#{order.orderId}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition duration-205 cursor-pointer">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Status Timeline */}
          {!isTerminal ? (
            <div className="bg-[#104a5f]/5 p-5 rounded-2xl border border-[#104a5f]/10">
              <h4 className="text-xs font-bold text-[#104a5f] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#104a5f]" /> Order Progress
              </h4>
              <div className="flex items-center justify-between overflow-x-auto pb-2 gap-2">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  const isCompleted = i <= currentStep;
                  const isCurrent = i === currentStep;
                  return (
                    <React.Fragment key={step.key}>
                      <div className="flex flex-col items-center relative flex-shrink-0">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isCurrent
                              ? "bg-[#104a5f] text-white ring-4 ring-[#104a5f]/20 scale-110 shadow"
                              : isCompleted
                              ? "bg-[#104a5f] text-white"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className={`text-[9px] mt-1.5 text-center leading-tight font-bold tracking-tight ${isCurrent ? "text-[#104a5f]" : "text-gray-500"}`}>
                          {step.label}
                        </span>
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className={`flex-1 h-0.5 min-w-[20px] rounded transition-all duration-300 -mt-3.5 ${i < currentStep ? "bg-[#104a5f]" : "bg-gray-200"}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={`px-5 py-4 rounded-xl text-xs font-bold border flex items-center ${order.status === "REJECTED" ? "bg-red-50 text-red-700 border-red-200/50" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
              <CircleDot className="w-4 h-4 mr-2 flex-shrink-0 animate-pulse" />
              Order {order.status === "REJECTED" ? "was rejected by the laundry shop." : "was cancelled."}
            </div>
          )}

          {/* Info Cards Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4">
              <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">Service Type</p>
              <p className="text-sm font-bold text-gray-800">{order.serviceType || "Standard Service"}</p>
            </div>
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4">
              <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">Payment Status</p>
              <p className="text-sm font-bold text-gray-800">{order.paymentStatus ?? "PENDING"}</p>
            </div>
            {order.laundryName && (
              <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 col-span-2 sm:col-span-1">
                <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">Laundry Shop</p>
                <p className="text-sm font-bold text-[#104a5f]">{order.laundryName}</p>
              </div>
            )}
            {order.driverName && (
              <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 col-span-2 sm:col-span-1">
                <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">Assigned Courier</p>
                <p className="text-sm font-bold text-indigo-700 flex items-center gap-1">
                  <Truck className="w-4 h-4 text-indigo-500" /> {order.driverName}
                </p>
              </div>
            )}
            {order.pickupAddress && (
              <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 col-span-2">
                <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">Pickup Address</p>
                <p className="text-xs font-semibold text-gray-700">{order.pickupAddress}</p>
              </div>
            )}
          </div>

          {/* Assigned Courier details (selfie, profile photo, vehicle details) */}
          {driver && (
            <div className="bg-gradient-to-br from-indigo-50/20 via-white to-gray-50/30 border border-indigo-100 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-indigo-100/50 pb-2">
                <Truck className="w-4 h-4 text-indigo-600 animate-pulse" />
                <h4 className="text-[10px] font-extrabold text-indigo-950 uppercase tracking-wider">
                  Pickup & Delivery Agent Details
                </h4>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                {/* Driver Profile Image */}
                <div className="flex-shrink-0">
                  {driver.profileImagePath ? (
                    <img
                      src={getMediaUrl(driver.profileImagePath) || ""}
                      alt={driver.firstName || "Driver Profile"}
                      className="w-14 h-14 rounded-full object-cover border-2 border-indigo-100 shadow bg-gray-50"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold text-lg shadow-inner">
                      {driver.firstName ? driver.firstName.charAt(0).toUpperCase() : "D"}
                    </div>
                  )}
                </div>

                {/* Driver Details & Vehicle Info */}
                <div className="flex-1 space-y-2 text-xs">
                  <div>
                    <p className="font-extrabold text-gray-800 text-sm">
                      {driver.firstName} {driver.lastName}
                    </p>
                    {driver.phoneNumber && (
                      <p className="text-gray-400 font-bold tracking-tight mt-0.5">
                        Phone: <a href={`tel:${driver.phoneNumber}`} className="text-indigo-600 hover:underline font-extrabold">{driver.phoneNumber}</a>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 bg-indigo-50/30 p-3 rounded-xl border border-indigo-100/30 font-semibold text-gray-700">
                    <div>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Vehicle Type</p>
                      <p className="text-xs capitalize">{driver.vehicleType || "N/A"}</p>
                    </div>
                    {driver.vehicleModel && (
                      <div>
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Vehicle Model</p>
                        <p className="text-xs">{driver.vehicleModel}</p>
                      </div>
                    )}
                    {driver.vehiclePlate && (
                      <div className="col-span-2">
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">License Plate</p>
                        <p className="text-xs font-mono font-extrabold text-indigo-700">{driver.vehiclePlate}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Vehicle Image (Optional) */}
                {driver.vehicleImagePath && (
                  <div className="flex-shrink-0">
                    <img
                      src={getMediaUrl(driver.vehicleImagePath) || ""}
                      alt="Courier Vehicle"
                      className="w-24 h-16 rounded-xl object-cover border border-gray-100 shadow bg-gray-50"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="bg-gray-50/20 p-4 rounded-xl border border-gray-100">
            <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2">Itemized List</h4>
            <ul className="space-y-2">
              {order.items.map((it, idx) => (
                <li key={it.itemId || `${it.service}-${idx}`} className="flex justify-between items-center text-xs bg-white/70 border border-gray-100 rounded-lg px-3 py-2.5 shadow-sm">
                  <span className="font-semibold text-gray-700">{it.service || it.description || "Laundry Service"}</span>
                  <span className="bg-[#104a5f]/10 text-[#104a5f] px-2 py-0.5 rounded-full font-bold">× {it.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Billing Box */}
          {["REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(order.status) && (
            <div className="border border-emerald-200 bg-emerald-50/30 rounded-xl p-5 space-y-3">
              <h4 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-700" /> Official Invoice
              </h4>
              <div className="space-y-2 text-xs font-semibold text-gray-600">
                {order.weight != null && order.weight > 0 && (
                  <div className="flex justify-between">
                    <span>Total Weight</span>
                    <span className="text-gray-800">{order.weight} kg</span>
                  </div>
                )}
                {order.laundryPrice != null && (
                  <div className="flex justify-between">
                    <span>Washing & Service Cost</span>
                    <span className="text-gray-800">LKR {order.laundryPrice.toFixed(2)}</span>
                  </div>
                )}
                {order.deliveryFee != null && (
                  <div className="flex justify-between">
                    <span>Courier Delivery Fee</span>
                    <span className="text-gray-800">LKR {order.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black border-t border-emerald-200 pt-2.5 mt-2.5 text-emerald-900">
                  <span>Grand Total Due</span>
                  <span>LKR {total.toFixed(2)}</span>
                </div>
              </div>
              {order.reviewNotes && (
                <div className="bg-white/60 p-2.5 rounded-lg border border-emerald-100 text-[10px] text-gray-500 italic mt-2">
                  <strong>Merchant Note:</strong> &quot;{order.reviewNotes}&quot;
                </div>
              )}
            </div>
          )}

          {/* ===== BANK RECEIPT UPLOAD FORM (with image upload) ===== */}
          {order.status === "SERVICE_COMPLETED" && (
            <form onSubmit={handleUploadReceiptSubmit} className="border border-amber-200 bg-amber-50/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-1.5">
                <span className="text-base">💳</span>
                <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
                  Bank Transfer Payment Instructions
                </h4>
              </div>
              <p className="text-xs text-gray-600 font-medium">
                Please transfer exactly <strong className="text-amber-800">LKR {total.toFixed(2)}</strong> to the following shop bank account:
              </p>
              
              <div className="bg-white border border-amber-200 rounded-xl p-3.5 space-y-2 shadow-sm text-xs font-semibold text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-400">Bank</span>
                  <span>Bank of Ceylon (BOC)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Holder</span>
                  <span>Laundryfy (Pvt) Ltd</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Account No.</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-800">1234567</span>
                    <button
                      type="button"
                      onClick={handleCopyBank}
                      className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1">Receipt Reference Number *</label>
                <input
                  required
                  placeholder="e.g. TXN-987654321"
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition font-semibold text-gray-800"
                />
              </div>
              
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1">Transaction Notes (optional)</label>
                <textarea
                  placeholder="Any reference description, transfer branch..."
                  value={receiptNotes}
                  onChange={(e) => setReceiptNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition resize-none font-semibold text-gray-800"
                />
              </div>

              {/* Receipt Image Upload */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1.5">
                  Upload Payment Receipt Image (Recommended)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setReceiptImage(file);
                      if (file) {
                        setReceiptPreviewUrl(URL.createObjectURL(file));
                      } else {
                        setReceiptPreviewUrl(null);
                      }
                    }}
                    className="hidden"
                    id="receipt-image-upload"
                  />
                  <label
                    htmlFor="receipt-image-upload"
                    className="px-4 py-2.5 bg-white border-2 border-dashed border-amber-300 rounded-xl text-xs font-bold text-amber-700 hover:border-amber-500 hover:bg-amber-50 transition-all cursor-pointer shadow-sm hover:scale-[1.01] flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    {receiptImage ? "Change Receipt" : "Upload Receipt Image"}
                  </label>
                  {receiptImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptImage(null);
                        setReceiptPreviewUrl(null);
                      }}
                      className="px-3 py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-extrabold border border-red-100 hover:bg-red-100 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {receiptPreviewUrl && (
                  <div className="mt-3 relative w-32 h-24 rounded-xl overflow-hidden border-2 border-amber-200 shadow-sm">
                    <img src={receiptPreviewUrl} alt="Receipt Preview" className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[8px] font-bold text-center py-0.5">
                      Receipt Preview
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] text-white font-bold rounded-xl text-xs transition duration-200 hover:shadow-lg disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? "Uploading..." : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    Submit Receipt & Payment Proof
                  </>
                )}
              </button>
            </form>
          )}

          {/* ===== DRIVER RATING FORM (status = DELIVERED_TO_CUSTOMER) ===== */}
          {order.status === "DELIVERED_TO_CUSTOMER" && order.driverId && !driverRated && (
            <form onSubmit={handleRateDriverSubmit} className="border border-indigo-200 bg-indigo-50/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">
                  Rate Your Delivery Driver
                </h4>
              </div>

              {/* Mini driver card for context */}
              {driver && (
                <div className="flex items-center gap-3 bg-white/60 border border-indigo-100 rounded-xl p-3">
                  {driver.profileImagePath ? (
                    <img
                      src={getMediaUrl(driver.profileImagePath) || ""}
                      alt={driver.firstName || "Driver"}
                      className="w-10 h-10 rounded-full object-cover border border-indigo-100 shadow-sm"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold text-sm">
                      {driver.firstName ? driver.firstName.charAt(0).toUpperCase() : "D"}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-extrabold text-gray-800">{driver.firstName} {driver.lastName}</p>
                    <p className="text-[10px] text-gray-400 font-semibold">
                      {driver.vehicleType}{driver.vehicleModel ? ` • ${driver.vehicleModel}` : ""}{driver.vehiclePlate ? ` • ${driver.vehiclePlate}` : ""}
                    </p>
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-600 font-medium">
                How was your delivery experience with {order.driverName || "the driver"}? Your feedback helps improve service quality.
              </p>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1.5">Select stars *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setDriverRatingVal(star)}
                      className={`text-3xl transition duration-150 cursor-pointer hover:scale-110 ${star <= driverRatingVal ? "text-indigo-400 scale-105" : "text-gray-200 hover:text-gray-300"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1">Write your review *</label>
                <textarea
                  required
                  placeholder="Was the driver punctual? How was the handling of your items?"
                  value={driverReviewText}
                  onChange={(e) => setDriverReviewText(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition resize-none font-semibold text-gray-800"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold rounded-xl text-xs transition duration-200 hover:shadow-lg disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? "Submitting..." : (
                  <>
                    <Truck className="w-3.5 h-3.5" />
                    Submit Driver Rating
                  </>
                )}
              </button>
            </form>
          )}

          {/* Driver rated confirmation */}
          {order.status === "DELIVERED_TO_CUSTOMER" && driverRated && (
            <div className="border border-indigo-200 bg-indigo-50/20 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <h4 className="font-extrabold text-indigo-800 uppercase tracking-wider text-[10px]">Driver Rated ✓</h4>
              </div>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={`text-lg leading-none ${star <= (order.driverRating || driverRatingVal) ? "text-indigo-400" : "text-gray-200"}`}>★</span>
                ))}
              </div>
              {(order.driverReview || driverReviewText) && (
                <p className="text-gray-650 italic font-semibold bg-white/40 p-2 rounded border border-indigo-100/50">
                  &quot;{order.driverReview || driverReviewText}&quot;
                </p>
              )}
            </div>
          )}

          {/* ===== CUSTOMER LAUNDRY RATING & REVIEW FORM ===== */}
          {order.status === "DELIVERED_TO_CUSTOMER" && (
            <form onSubmit={handleRateLaundrySubmit} className="border border-emerald-200 bg-emerald-50/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-1.5">
                <span className="text-base">⭐</span>
                <h4 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                  Rate Merchant Service
                </h4>
              </div>
              <p className="text-xs text-gray-600 font-medium">
                Your clothes have been returned successfully! Please rate and review your experience with {order.laundryName || "our shop"}.
              </p>
              
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1.5">Select stars *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-3xl transition duration-150 cursor-pointer hover:scale-110 ${star <= rating ? "text-amber-400 scale-105" : "text-gray-200 hover:text-gray-300"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1">Write your review *</label>
                <textarea
                  required
                  placeholder="How was the washing quality, pricing, timing?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition resize-none font-semibold text-gray-800"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-500 mb-1.5">Add a Photo (Optional)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setReviewImage(file);
                      if (file) {
                        const url = URL.createObjectURL(file);
                        setPreviewUrl(url);
                      } else {
                        setPreviewUrl(null);
                      }
                    }}
                    className="hidden"
                    id="review-image-upload"
                  />
                  <label
                    htmlFor="review-image-upload"
                    className="px-4 py-2.5 bg-white border border-dashed border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:border-[#104a5f] hover:text-[#104a5f] transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
                  >
                    {reviewImage ? "Change Image" : "Upload Review Image"}
                  </label>
                  {reviewImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewImage(null);
                        setPreviewUrl(null);
                      }}
                      className="px-3 py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-extrabold border border-red-100 hover:bg-red-100 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {previewUrl && (
                  <div className="mt-3 relative w-24 h-24 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                    <img src={previewUrl} alt="Review Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-[#104a5f] text-white font-bold rounded-xl text-xs transition duration-200 hover:bg-[#1a6b8a] disabled:opacity-50 cursor-pointer flex items-center justify-center"
              >
                {submitting ? "Submitting..." : "Submit Review & Finalize Booking"}
              </button>
            </form>
          )}

          {/* ===== RECEIPT DETAILS DISPLAY ===== */}
          {order.bankReceiptName && (
            <div className="border border-amber-200 bg-amber-50/20 rounded-xl p-4 space-y-2 text-xs">
              <h4 className="font-extrabold text-amber-800 uppercase tracking-wider text-[10px]">Payment Details</h4>
              <p className="text-gray-700 font-semibold mt-1">
                <span className="text-gray-400">Reference No:</span> {order.bankReceiptName}
              </p>
              {order.paymentNotes && (
                <p className="text-gray-500 italic mt-1 font-medium bg-white/40 p-2 rounded border border-amber-100/50">
                  &quot;Note: {order.paymentNotes}&quot;
                </p>
              )}
              {/* Show receipt image thumbnail */}
              {order.receiptImagePath && (
                <div className="mt-2">
                  <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> Receipt Image
                  </p>
                  <a href={getMediaUrl(order.receiptImagePath) || "#"} target="_blank" rel="noopener noreferrer" className="inline-block">
                    <img
                      src={getMediaUrl(order.receiptImagePath) || ""}
                      alt="Payment Receipt"
                      className="w-40 h-28 rounded-xl object-cover border-2 border-amber-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* ===== LAUNDRY RATING DISPLAY ===== */}
          {order.laundryRating ? (
            <div className="border border-emerald-200 bg-emerald-50/20 rounded-xl p-4 space-y-2 text-xs">
              <h4 className="font-extrabold text-emerald-800 uppercase tracking-wider text-[10px]">Your Laundry Rating & Review</h4>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={`text-lg leading-none ${star <= (order.laundryRating || 0) ? "text-amber-400" : "text-gray-200"}`}>★</span>
                ))}
              </div>
              {order.laundryReview && (
                <p className="text-gray-650 italic font-semibold bg-white/40 p-2 rounded border border-emerald-100/50">
                  &quot;{order.laundryReview}&quot;
                </p>
              )}
            </div>
          ) : null}

          {/* ===== DRIVER RATING DISPLAY (for completed orders) ===== */}
          {order.driverRating && order.driverRating > 0 && order.status === "COMPLETED" ? (
            <div className="border border-indigo-200 bg-indigo-50/20 rounded-xl p-4 space-y-2 text-xs">
              <h4 className="font-extrabold text-indigo-800 uppercase tracking-wider text-[10px]">Your Driver Rating & Review</h4>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={`text-lg leading-none ${star <= (order.driverRating || 0) ? "text-indigo-400" : "text-gray-200"}`}>★</span>
                  ))}
                </div>
                <span className="text-gray-400 font-semibold">for {order.driverName || "Driver"}</span>
              </div>
              {order.driverReview && (
                <p className="text-gray-650 italic font-semibold bg-white/40 p-2 rounded border border-indigo-100/50">
                  &quot;{order.driverReview}&quot;
                </p>
              )}
            </div>
          ) : null}

          {/* Total for non-reviewed */}
          {!["REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(order.status) && total > 0 && (
            <div className="flex justify-between items-center bg-[#104a5f]/5 border border-[#104a5f]/10 rounded-xl px-4 py-3 text-xs">
              <span className="text-gray-600 font-bold">Estimated Wash Cost</span>
              <span className="text-base font-black text-[#104a5f]">LKR {total.toFixed(2)}</span>
            </div>
          )}

          <p className="text-[10px] text-gray-400 text-center font-semibold uppercase tracking-wider">
            Booking Placed: {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
