"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import { User, Mail, Building2, Phone, MapPin, Image as ImageIcon, ClipboardList, Check, X, Scale, Eye, Package, Truck, CheckCircle2, Star } from "lucide-react";
import { API_BASE } from "@/lib/auth";
import { useRequireAuth } from "@/lib/hooks";
import { useOrderApi } from "@/lib/hooks";
import { Order, OrderReviewRequest } from "@/lib/types";

type LaundryProfile = {
  id: string;
  userId: string;
  laundryName: string;
  businessRegistrationNumber?: string;
  taxId?: string;
  description?: string;
  servicesOffered?: string;
  openingHours?: string;
  closingHours?: string;
  ownerFirstName?: string;
  ownerLastName?: string;
  ownerEmail?: string;
  address?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  province?: string;
  contactNumber?: string;
  alternateContactNumber?: string;
  website?: string;
  contactEmail?: string;
  logoPath?: string;
  shopImagePath?: string;
  additionalImagePaths?: string[];
  verified: boolean;
  createdAt?: number;
};

type DashboardSection = "profile" | "orders" | "reviews";
type OrderTab = "pending" | "active" | "delivered" | "completed";

const imageUrlFromPath = (path?: string) => {
  if (!path) return null;
  const normalized = path.replace(/\\/g, "/");
  return `${API_BASE}/${normalized}`;
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  ACCEPTED: "bg-blue-100 text-blue-800 border-blue-200",
  REJECTED: "bg-red-100 text-red-700 border-red-200",
  DRIVER_ASSIGNED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  PICKED_UP: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-teal-100 text-teal-800 border-teal-200",
  REVIEWED: "bg-amber-100 text-amber-800 border-amber-200",
  SERVICE_COMPLETED: "bg-sky-100 text-sky-800 border-sky-200",
  RECEIPT_UPLOADED: "bg-orange-100 text-orange-800 border-orange-200",
  READY_FOR_DELIVERY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  DELIVERY_ASSIGNED: "bg-cyan-100 text-cyan-800 border-cyan-200",
  DELIVERED_TO_CUSTOMER: "bg-emerald-100 text-emerald-800 border-emerald-200",
  COMPLETED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  DRIVER_ASSIGNED: "Driver Assigned",
  PICKED_UP: "Picked Up",
  DELIVERED: "Delivered to Laundry",
  REVIEWED: "Priced & Reviewed",
  SERVICE_COMPLETED: "Service Completed",
  RECEIPT_UPLOADED: "Receipt Uploaded",
  READY_FOR_DELIVERY: "Ready for Delivery",
  DELIVERY_ASSIGNED: "Delivery Assigned",
  DELIVERED_TO_CUSTOMER: "Delivered to Customer",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const LaundryDashboard = () => {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["LAUNDRY"]);
  const { getLaundryOrders, acceptOrder, rejectOrder, reviewOrder, completeService, confirmPaymentReceipt } = useOrderApi();

  const [activeSection, setActiveSection] = useState<DashboardSection>("orders");
  const [activeTab, setActiveTab] = useState<OrderTab>("pending");
  const [laundryProfile, setLaundryProfile] = useState<LaundryProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Review modal state
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviewForm, setReviewForm] = useState<OrderReviewRequest>({
    weight: 0,
    laundryPrice: 0,
    deliveryFee: 0,
    reviewNotes: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchLaundryProfile = async () => {
      if (!isHydrated || !isAuthorized || !user?.userId) return;

      try {
        const token = localStorage.getItem("laundrifyToken");
        
        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(`${API_BASE}/api/laundry/${user.userId}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch laundry profile");
        }

        const data = await response.json();
        setLaundryProfile(data);
      } catch (err) {
        console.error("Error fetching laundry profile:", err);
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchLaundryProfile();
  }, [isHydrated, isAuthorized, user?.userId]);

  // Fetch orders when profile loads
  const fetchOrders = async () => {
    if (!laundryProfile?.id) return;
    setOrdersLoading(true);
    try {
      const data = await getLaundryOrders(laundryProfile.id);
      setOrders(data || []);
    } catch (err) {
      console.error("Error fetching laundry orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [laundryProfile?.id]);

  // Filter orders by tab
  const filteredOrders = orders.filter((o) => {
    switch (activeTab) {
      case "pending": return o.status === "PENDING";
      case "active": return ["ACCEPTED", "DRIVER_ASSIGNED", "PICKED_UP", "REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED"].includes(o.status);
      case "delivered": return o.status === "DELIVERED";
      case "completed": return ["DELIVERED_TO_CUSTOMER", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status);
      default: return true;
    }
  });

  const orderCounts = {
    pending: orders.filter((o) => o.status === "PENDING").length,
    active: orders.filter((o) => ["ACCEPTED", "DRIVER_ASSIGNED", "PICKED_UP", "REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED"].includes(o.status)).length,
    delivered: orders.filter((o) => o.status === "DELIVERED").length,
    completed: orders.filter((o) => ["DELIVERED_TO_CUSTOMER", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status)).length,
  };

  const handleAccept = async (orderId: string) => {
    try {
      await acceptOrder(orderId);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (orderId: string) => {
    try {
      await rejectOrder(orderId);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteService = async (orderId: string) => {
    try {
      await completeService(orderId);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmPaymentReceipt = async (orderId: string) => {
    try {
      await confirmPaymentReceipt(orderId);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenReview = (order: Order) => {
    setReviewingOrder(order);
    setReviewForm({ weight: 0, laundryPrice: 0, deliveryFee: 0, reviewNotes: "" });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingOrder) return;
    setSubmittingReview(true);
    try {
      await reviewOrder(reviewingOrder.orderId, reviewForm);
      setReviewingOrder(null);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!isHydrated || !isAuthorized || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#B1CBC9] pt-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F2D20]"></div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#B1CBC9] pt-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F2D20] mx-auto mb-4"></div>
            <p className="text-[#0F2D20]/60">Loading laundry dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#B1CBC9] pt-20 p-6">
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-lg max-w-md">
            <p className="font-semibold text-lg mb-2">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#B1CBC9] pt-20 pb-12 px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-[#0F2D20] mb-2 font-[Changa_One]">Laundry Dashboard</h1>
                <p className="text-[#0F2D20]/70 text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Welcome back, {laundryProfile?.laundryName || user.name}!
                </p>
              </div>
              <div className="flex items-center gap-3">
                {orderCounts.pending > 0 && (
                  <div className="bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-md animate-pulse">
                    <span className="font-semibold">{orderCounts.pending} Pending</span>
                  </div>
                )}
                <div className="bg-[#0F2D20] text-white px-6 py-3 rounded-lg shadow-md">
                  <span className="font-semibold">{laundryProfile?.verified ? "Verified Laundry" : "Laundry Owner"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[260px_1fr] gap-6">
            {/* Sidebar */}
            <aside className="bg-[#FEFEFE]/50 backdrop-blur-sm rounded-2xl shadow-lg p-4 border border-[#0F2D20]/10 h-fit">
              <button
                onClick={() => setActiveSection("orders")}
                className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition ${
                  activeSection === "orders" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <ClipboardList className="w-4 h-4" /> Orders
                  {orderCounts.pending > 0 && (
                    <span className="ml-auto bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full">{orderCounts.pending}</span>
                  )}
                </span>
              </button>
              <button
                onClick={() => setActiveSection("reviews")}
                className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition ${
                  activeSection === "reviews" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Customer Reviews
                </span>
              </button>
              <button
                onClick={() => setActiveSection("profile")}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === "profile" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <User className="w-4 h-4" /> Profile
                </span>
              </button>
            </aside>

            {/* Main Content */}
            <section className="space-y-6">
              {activeSection === "orders" && (
                <>
                  {/* Order Tabs */}
                  <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg border border-[#0F2D20]/10 overflow-hidden">
                    <div className="flex border-b border-[#0F2D20]/10">
                      {([
                        { key: "pending", label: "Pending", icon: Package, count: orderCounts.pending },
                        { key: "active", label: "Active", icon: Truck, count: orderCounts.active },
                        { key: "delivered", label: "Delivered", icon: CheckCircle2, count: orderCounts.delivered },
                        { key: "completed", label: "Completed", icon: Check, count: orderCounts.completed },
                      ] as const).map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className={`flex-1 px-4 py-3.5 text-sm font-medium transition flex items-center justify-center gap-2 ${
                            activeTab === tab.key
                              ? "bg-[#0F2D20] text-white"
                              : "text-[#0F2D20]/70 hover:bg-[#0F2D20]/5"
                          }`}
                        >
                          <tab.icon className="w-4 h-4" />
                          {tab.label}
                          {tab.count > 0 && (
                            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                              activeTab === tab.key ? "bg-white/20" : "bg-[#0F2D20]/10"
                            }`}>
                              {tab.count}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="p-6">
                      {ordersLoading ? (
                        <div className="py-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0F2D20] mx-auto mb-3" />
                          <p className="text-sm text-[#0F2D20]/60">Loading orders...</p>
                        </div>
                      ) : filteredOrders.length === 0 ? (
                        <div className="py-8 text-center text-[#0F2D20]/50">
                          <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
                          <p className="text-sm">No {activeTab} orders</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {filteredOrders.map((order) => (
                            <div key={order.orderId} className="bg-white/60 border border-[#0F2D20]/10 rounded-xl p-5 hover:shadow-md transition">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="font-semibold text-[#0F2D20]">Order #{order.orderId.slice(-8)}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status] || ""}`}>
                                      {STATUS_LABELS[order.status] || order.status}
                                    </span>
                                  </div>
                                  <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-[#0F2D20]/80">
                                    <p><span className="text-[#0F2D20]/50">Service:</span> {order.serviceType || "-"}</p>
                                    <p><span className="text-[#0F2D20]/50">Items:</span> {order.items?.length || 0}</p>
                                    {order.customerName && (
                                      <p><span className="text-[#0F2D20]/50">Customer:</span> {order.customerName}</p>
                                    )}
                                    {order.customerPhone && (
                                      <p><span className="text-[#0F2D20]/50">Phone:</span> {order.customerPhone}</p>
                                    )}
                                    {order.pickupAddress && (
                                      <p className="col-span-2"><span className="text-[#0F2D20]/50">Pickup:</span> {order.pickupAddress}, {order.pickupCity}</p>
                                    )}
                                    {order.driverName && (
                                      <p><span className="text-[#0F2D20]/50">Driver:</span> {order.driverName}</p>
                                    )}
                                  </div>
                                  {["REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(order.status) && (
                                    <div className="mt-2 text-sm text-[#104a5f] bg-[#104a5f]/5 rounded-lg px-3 py-2">
                                      Weight: {order.weight}kg • Laundry: LKR {order.laundryPrice?.toFixed(2)} • Delivery: LKR {order.deliveryFee?.toFixed(2)} • <strong>Total: LKR {order.totalPrice?.toFixed(2)}</strong>
                                    </div>
                                  )}
                                  {order.bankReceiptName && (
                                    <div className="mt-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2 border border-amber-200/50">
                                      <p className="font-semibold">Bank Receipt Reference: {order.bankReceiptName}</p>
                                      {order.paymentNotes && <p className="text-xs text-amber-600 mt-0.5">Notes: "{order.paymentNotes}"</p>}
                                    </div>
                                  )}
                                  {order.laundryRating ? (
                                    <div className="mt-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-200/50">
                                      <p className="font-semibold flex items-center gap-1">
                                        Rating: {order.laundryRating} ★
                                      </p>
                                      {order.laundryReview && <p className="text-xs text-emerald-600 mt-0.5">Review: "{order.laundryReview}"</p>}
                                    </div>
                                  ) : null}
                                  <p className="mt-2 text-xs text-[#0F2D20]/40">
                                    {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
                                  </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-col gap-2 flex-shrink-0">
                                  {order.status === "PENDING" && (
                                    <>
                                      <button
                                        onClick={() => handleAccept(order.orderId)}
                                        className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition"
                                      >
                                        <Check className="w-4 h-4" /> Accept
                                      </button>
                                      <button
                                        onClick={() => handleReject(order.orderId)}
                                        className="flex items-center gap-1.5 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition"
                                      >
                                        <X className="w-4 h-4" /> Reject
                                      </button>
                                    </>
                                  )}
                                  {order.status === "DELIVERED" && (
                                    <button
                                      onClick={() => handleOpenReview(order)}
                                      className="flex items-center gap-1.5 px-4 py-2 bg-[#0F2D20] text-white rounded-lg text-sm font-medium hover:bg-[#0F2D20]/90 transition"
                                    >
                                      <Scale className="w-4 h-4" /> Review
                                    </button>
                                  )}
                                  {order.status === "REVIEWED" && (
                                    <button
                                      onClick={() => handleCompleteService(order.orderId)}
                                      className="flex items-center gap-1.5 px-4 py-2 bg-[#0F2D20] text-white rounded-lg text-sm font-medium hover:bg-[#0F2D20]/90 transition"
                                    >
                                      <CheckCircle2 className="w-4 h-4" /> Complete Service
                                    </button>
                                  )}
                                  {order.status === "RECEIPT_UPLOADED" && (
                                    <button
                                      onClick={() => handleConfirmPaymentReceipt(order.orderId)}
                                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                                    >
                                      <CheckCircle2 className="w-4 h-4" /> Confirm Payment
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {activeSection === "profile" && (
                <>
                  <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
                    <div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
                      <div className="bg-[#B1CBC9] p-3 rounded-full">
                        <Building2 className="w-6 h-6 text-[#0F2D20]" />
                      </div>
                      <h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Laundry Profile</h2>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Laundry Name</label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.laundryName || "-"}</p>
                      </div>
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Business Registration No</label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.businessRegistrationNumber || "-"}</p>
                      </div>
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2">
                          <Mail className="w-4 h-4" /> Contact Email
                        </label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.contactEmail || laundryProfile?.ownerEmail || user.email}</p>
                      </div>
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2">
                          <Phone className="w-4 h-4" /> Contact Number
                        </label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.contactNumber || "-"}</p>
                      </div>
                      <div className="md:col-span-2 bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2">
                          <MapPin className="w-4 h-4" /> Address
                        </label>
                        <p className="text-lg text-[#0F2D20] font-semibold">
                          {[laundryProfile?.address, laundryProfile?.city, laundryProfile?.district, laundryProfile?.province]
                            .filter(Boolean)
                            .join(", ") || "-"}
                        </p>
                      </div>
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Opening Hours</label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.openingHours || "-"}</p>
                      </div>
                      <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Closing Hours</label>
                        <p className="text-lg text-[#0F2D20] font-semibold">{laundryProfile?.closingHours || "-"}</p>
                      </div>
                      <div className="md:col-span-2 bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Services Offered</label>
                        <p className="text-[#0F2D20] whitespace-pre-line">{laundryProfile?.servicesOffered || "-"}</p>
                      </div>
                      <div className="md:col-span-2 bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                        <label className="text-sm font-semibold text-[#0F2D20]/60">Description</label>
                        <p className="text-[#0F2D20] whitespace-pre-line">{laundryProfile?.description || "-"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
                    <div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
                      <div className="bg-[#B1CBC9] p-3 rounded-full">
                        <ImageIcon className="w-6 h-6 text-[#0F2D20]" />
                      </div>
                      <h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Profile Images</h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {imageUrlFromPath(laundryProfile?.logoPath) && (
                        <div>
                          <p className="text-sm font-medium mb-2 text-[#0F2D20]">Logo</p>
                          <img src={imageUrlFromPath(laundryProfile?.logoPath) || ""} alt="Laundry logo" className="w-full h-44 object-cover rounded-lg border" />
                        </div>
                      )}
                      {imageUrlFromPath(laundryProfile?.shopImagePath) && (
                        <div>
                          <p className="text-sm font-medium mb-2 text-[#0F2D20]">Shop Image</p>
                          <img src={imageUrlFromPath(laundryProfile?.shopImagePath) || ""} alt="Laundry shop" className="w-full h-44 object-cover rounded-lg border" />
                        </div>
                      )}
                      {(laundryProfile?.additionalImagePaths || []).map((path, index) => (
                        <div key={path + index}>
                          <p className="text-sm font-medium mb-2 text-[#0F2D20]">Additional Image {index + 1}</p>
                          <img src={imageUrlFromPath(path) || ""} alt={`Laundry additional ${index + 1}`} className="w-full h-44 object-cover rounded-lg border" />
                        </div>
                      ))}
                    </div>
                    {!imageUrlFromPath(laundryProfile?.logoPath) && !imageUrlFromPath(laundryProfile?.shopImagePath) && (laundryProfile?.additionalImagePaths || []).length === 0 && (
                      <p className="text-sm text-[#0F2D20]/70">No profile images found.</p>
                    )}
                  </div>
                </>
              )}

              {activeSection === "reviews" && (
                <div className="space-y-6">
                  {/* Reviews Summary Header Card */}
                  <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-[#0F2D20]/10">
                    <h3 className="text-xl font-bold text-[#0F2D20] mb-4 font-[Changa_One] flex items-center gap-2">
                      <Star className="w-6 h-6 text-amber-500 fill-amber-500" /> Customer Ratings & Reviews
                    </h3>
                    {(() => {
                      const ratedOrders = orders.filter((o) => o.laundryRating && o.laundryRating > 0);
                      if (ratedOrders.length === 0) {
                        return (
                          <div className="text-[#0F2D20]/70 text-sm">
                            No ratings or reviews received yet from completed orders.
                          </div>
                        );
                      }
                      const avgRating = ratedOrders.reduce((sum, o) => sum + (o.laundryRating || 0), 0) / ratedOrders.length;
                      return (
                        <div className="grid sm:grid-cols-2 gap-4 items-center">
                          <div className="bg-white/60 p-4 rounded-xl border border-[#0F2D20]/10 flex flex-col items-center justify-center text-center">
                            <span className="text-4xl font-extrabold text-[#0F2D20]">{avgRating.toFixed(1)}</span>
                            <div className="flex gap-1 my-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-5 h-5 ${
                                    star <= Math.round(avgRating)
                                      ? "text-amber-500 fill-amber-500"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-[#0F2D20]/60">Based on {ratedOrders.length} customer reviews</span>
                          </div>
                          <div className="space-y-2">
                            {[5, 4, 3, 2, 1].map((stars) => {
                              const count = ratedOrders.filter((o) => Math.round(o.laundryRating || 0) === stars).length;
                              const pct = (count / ratedOrders.length) * 100;
                              return (
                                <div key={stars} className="flex items-center gap-2 text-sm text-[#0F2D20]/80">
                                  <span className="w-12 text-right font-medium">{stars} Star</span>
                                  <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                                  </div>
                                  <span className="w-8 text-xs text-[#0F2D20]/60">{count}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-3">
                    {(() => {
                      const ratedOrders = orders.filter((o) => o.laundryRating && o.laundryRating > 0);
                      if (ratedOrders.length === 0) return null;

                      return ratedOrders.map((order) => (
                        <div key={order.orderId} className="bg-white/60 border border-[#0F2D20]/10 rounded-xl p-5 hover:shadow-md transition">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-[#0F2D20]">{order.customerName || "Verified Customer"}</span>
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-3.5 h-3.5 ${
                                        star <= (order.laundryRating || 0)
                                          ? "text-amber-500 fill-amber-500"
                                          : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-xs text-[#0F2D20]/50 mt-1">
                                Order #{order.orderId.slice(-8)} • {order.serviceType || "Laundry Service"}
                              </p>
                              {order.laundryReview && (
                                <p className="text-[#0F2D20] text-sm mt-3 bg-white/40 p-3 rounded-lg border border-[#0F2D20]/5 italic">
                                  "{order.laundryReview}"
                                </p>
                              )}
                            </div>
                            <span className="text-[11px] text-[#0F2D20]/40 whitespace-nowrap">
                              {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
                            </span>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setReviewingOrder(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-[#0F2D20] flex items-center gap-2">
                    <Scale className="w-5 h-5" /> Review Order
                  </h4>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Order #{reviewingOrder.orderId.slice(-8)} • {reviewingOrder.customerName || "Customer"}
                  </p>
                </div>
                <button onClick={() => setReviewingOrder(null)} className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">✕</button>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0F2D20] mb-1.5">Weight (kg) *</label>
                <input
                  required
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={reviewForm.weight || ""}
                  onChange={(e) => setReviewForm({ ...reviewForm, weight: parseFloat(e.target.value) || 0 })}
                  placeholder="Enter weight in kg"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0F2D20]/20 focus:border-[#0F2D20] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F2D20] mb-1.5">Laundry Price (LKR) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={reviewForm.laundryPrice || ""}
                  onChange={(e) => setReviewForm({ ...reviewForm, laundryPrice: parseFloat(e.target.value) || 0 })}
                  placeholder="Wash/service cost"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0F2D20]/20 focus:border-[#0F2D20] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F2D20] mb-1.5">Delivery Fee (LKR) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={reviewForm.deliveryFee || ""}
                  onChange={(e) => setReviewForm({ ...reviewForm, deliveryFee: parseFloat(e.target.value) || 0 })}
                  placeholder="Delivery charge"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0F2D20]/20 focus:border-[#0F2D20] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F2D20] mb-1.5">Notes (optional)</label>
                <textarea
                  value={reviewForm.reviewNotes || ""}
                  onChange={(e) => setReviewForm({ ...reviewForm, reviewNotes: e.target.value })}
                  placeholder="Any notes about this order..."
                  rows={2}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0F2D20]/20 focus:border-[#0F2D20] outline-none transition resize-none"
                />
              </div>

              {/* Total preview */}
              <div className="bg-[#0F2D20]/5 rounded-xl px-4 py-3 flex justify-between items-center">
                <span className="text-sm text-[#0F2D20]/70">Total Price</span>
                <span className="text-xl font-bold text-[#0F2D20]">
                  LKR {((reviewForm.laundryPrice || 0) + (reviewForm.deliveryFee || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewingOrder(null)}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 bg-[#0F2D20] text-white rounded-xl text-sm font-medium hover:bg-[#0F2D20]/90 transition disabled:opacity-50"
                >
                  {submittingReview ? "Submitting..." : "Submit Review & Price"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default LaundryDashboard;
