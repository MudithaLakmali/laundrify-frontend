"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import {
  User,
  Mail,
  Building2,
  Phone,
  MapPin,
  Image as ImageIcon,
  ClipboardList,
  Check,
  X,
  Scale,
  Eye,
  Package,
  Truck,
  CheckCircle2,
  Star,
  ExternalLink,
  Calendar,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  Activity,
  FileText,
  Globe,
  ShieldCheck,
  Sparkles,
  RefreshCw
} from "lucide-react";
import { useRequireAuth, useOrderApi } from "@/lib/hooks";
import { Order, OrderReviewRequest } from "@/lib/types";
import { toast } from "react-toastify";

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

type DashboardSection = "orders" | "reviews" | "profile";
type OrderTab = "pending" | "active" | "delivered" | "completed";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-600 border-amber-100",
  ACCEPTED: "bg-blue-50 text-blue-600 border-blue-100",
  REJECTED: "bg-red-50 text-red-600 border-red-100",
  DRIVER_ASSIGNED: "bg-indigo-50 text-indigo-600 border-indigo-100",
  PICKED_UP: "bg-purple-50 text-purple-600 border-purple-100",
  DELIVERED: "bg-teal-50 text-teal-600 border-teal-100",
  REVIEWED: "bg-amber-50 text-amber-600 border-amber-100",
  SERVICE_COMPLETED: "bg-sky-50 text-sky-600 border-sky-100",
  RECEIPT_UPLOADED: "bg-orange-50 text-orange-600 border-orange-100",
  READY_FOR_DELIVERY: "bg-emerald-50 text-emerald-600 border-emerald-100",
  DELIVERY_ASSIGNED: "bg-cyan-50 text-cyan-600 border-cyan-100",
  DELIVERED_TO_CUSTOMER: "bg-emerald-50 text-emerald-600 border-emerald-100",
  COMPLETED: "bg-green-50 text-green-600 border-green-100",
  CANCELLED: "bg-slate-50 text-slate-500 border-slate-100",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending Approval",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  DRIVER_ASSIGNED: "Driver Assigned",
  PICKED_UP: "In Transit to Shop",
  DELIVERED: "Received at Laundry",
  REVIEWED: "Reviewed & Priced",
  SERVICE_COMPLETED: "Service Completed",
  RECEIPT_UPLOADED: "Receipt Uploaded",
  READY_FOR_DELIVERY: "Ready for Delivery",
  DELIVERY_ASSIGNED: "Delivery Assigned",
  DELIVERED_TO_CUSTOMER: "Delivered to Customer",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default function LaundryDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["LAUNDRY"]);
  const { getLaundryOrders, acceptOrder, rejectOrder, reviewOrder, completeService, confirmPaymentReceipt } = useOrderApi();

  const [activeSection, setActiveSection] = useState<DashboardSection>("orders");
  const [activeTab, setActiveTab] = useState<OrderTab>("pending");
  const [laundryProfile, setLaundryProfile] = useState<LaundryProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Review form state inside modal
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewForm, setReviewForm] = useState<OrderReviewRequest>({
    weight: 0,
    laundryPrice: 0,
    deliveryFee: 0,
    reviewNotes: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";

  // Construct absolute image URL
  const getImageUrl = (path?: string) => {
    if (!path) return "/placeholder.png";
    return `${apiBase}/${path.replace(/\\/g, "/")}`;
  };

  const loadProfile = async () => {
    if (!isHydrated || !isAuthorized || !user?.userId) return;

    try {
      const token = localStorage.getItem("laundrifyToken");
      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const response = await fetch(`${apiBase}/api/laundry/${user.userId}`, {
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

  const fetchOrders = async () => {
    if (!laundryProfile?.id) return;
    setOrdersLoading(true);
    try {
      const data = await getLaundryOrders(laundryProfile.id);
      setOrders(data || []);
      
      // Update selected order details modal if active
      if (selectedOrder) {
        const updatedSelected = (data || []).find((o) => o.orderId === selectedOrder.orderId);
        if (updatedSelected) {
          setSelectedOrder(updatedSelected);
        }
      }
    } catch (err) {
      console.error("Error fetching laundry orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [isHydrated, isAuthorized, user?.userId]);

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

  // Actions
  const handleAccept = async (orderId: string) => {
    if (confirm("Are you sure you want to ACCEPT this order pickup request?")) {
      try {
        await acceptOrder(orderId);
        toast.success("Order accepted successfully!");
        await fetchOrders();
      } catch (e) {
        toast.error("Failed to accept order.");
      }
    }
  };

  const handleReject = async (orderId: string) => {
    if (confirm("Are you sure you want to REJECT this order?")) {
      try {
        await rejectOrder(orderId);
        toast.warn("Order has been rejected.");
        await fetchOrders();
      } catch (e) {
        toast.error("Failed to reject order.");
      }
    }
  };

  const handleCompleteService = async (orderId: string) => {
    if (confirm("Mark this laundry order as SERVICE_COMPLETED? The clothes will be readied for packaging.")) {
      try {
        await completeService(orderId);
        toast.success("Service processing completed!");
        await fetchOrders();
      } catch (e) {
        toast.error("Failed to update status.");
      }
    }
  };

  const handleConfirmPaymentReceipt = async (orderId: string) => {
    if (confirm("Confirm that LKR bank receipt payment has been verified?")) {
      try {
        await confirmPaymentReceipt(orderId);
        toast.success("Payment verified! Order is completing.");
        await fetchOrders();
      } catch (e) {
        toast.error("Failed to verify payment receipt.");
      }
    }
  };

  const handleOpenReview = (order: Order) => {
    setReviewForm({ 
      weight: order.weight || 0, 
      laundryPrice: order.laundryPrice || 0, 
      deliveryFee: order.deliveryFee || 250, 
      reviewNotes: order.reviewNotes || "" 
    });
    setIsReviewing(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmittingReview(true);
    try {
      await reviewOrder(selectedOrder.orderId, reviewForm);
      toast.success("Order pricing and specifications reviewed successfully!");
      setIsReviewing(false);
      await fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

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

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 pt-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#104a5f] mb-3" />
          <p className="text-slate-400 text-sm font-medium">Synchronizing laundry session...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20 px-4">
          <div className="bg-red-50 border border-red-100 p-6 rounded-2xl max-w-md shadow-sm text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold text-red-700">Account Sync Failed</h3>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-[#f0f7f9] to-[#e1edf1]">
      <Navbar />
      <div className="flex flex-col lg:flex-row pt-24 px-6 pb-12 gap-8 max-w-7xl mx-auto">
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-64 space-y-4 flex-shrink-0">
          {/* Card 1: Shop Profile Card */}
          <div className="bg-white/80 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-white/20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-100 flex-shrink-0 bg-slate-50 flex items-center justify-center relative shadow-inner">
                <img 
                  src={getImageUrl(laundryProfile?.logoPath)} 
                  alt={laundryProfile?.laundryName || "Logo"} 
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs font-bold text-[#104a5f] truncate" title={laundryProfile?.laundryName || "Laundry Shop"}>
                  {laundryProfile?.laundryName || "Laundry Shop"}
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {laundryProfile?.verified ? (
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold border border-emerald-100 flex items-center gap-1 w-fit">
                      <ShieldCheck className="w-2.5 h-2.5" /> Verified Shop
                    </span>
                  ) : (
                    <span className="text-[9px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-semibold border border-amber-100 flex items-center gap-1 w-fit">
                      <Clock className="w-2.5 h-2.5" /> Pending Approval
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Sidebar Menu buttons */}
          <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 space-y-1.5">
            <button
              onClick={() => setActiveSection("orders")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "orders"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <ClipboardList className="w-4 h-4 flex-shrink-0" />
              <span>Processing Orders</span>
              {orderCounts.pending > 0 && (
                <span className="ml-auto bg-amber-500 text-white text-[9px] px-2 py-0.5 rounded-full animate-pulse">
                  {orderCounts.pending}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setActiveSection("reviews")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "reviews"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <Star className="w-4 h-4 flex-shrink-0 text-amber-500 fill-amber-500" />
              <span>Customer Reviews</span>
            </button>
            
            <button
              onClick={() => setActiveSection("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "profile"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <Building2 className="w-4 h-4 flex-shrink-0" />
              <span>Business Profile</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0">
          
          {/* SECTION: ORDERS */}
          {activeSection === "orders" && (
            <div className="space-y-6">
              {/* 1. Welcome Stats Banner */}
              <div className="bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] rounded-2xl shadow-xl p-6 text-white border border-white/10 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none flex items-center justify-center">
                  <Sparkles className="w-64 h-64" />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-black font-[Changa_One] tracking-wide mb-1">
                        Partner Operations Hub
                      </h1>
                      <p className="text-white/80 text-sm font-medium">
                        Accept bookings, track service progression, and manage your facility details.
                      </p>
                    </div>
                    <button
                      onClick={fetchOrders}
                      className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/10 transition duration-200 cursor-pointer flex-shrink-0"
                      title="Refresh orders list"
                    >
                      <RefreshCw className={`w-4 h-4 ${ordersLoading ? "animate-spin" : ""}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/10">
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 text-center border border-white/5">
                      <span className="block text-xl sm:text-2xl font-black text-amber-300">{orderCounts.pending}</span>
                      <span className="text-[9px] text-white/70 uppercase font-semibold">Incoming</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 text-center border border-white/5">
                      <span className="block text-xl sm:text-2xl font-black text-blue-300">{orderCounts.active}</span>
                      <span className="text-[9px] text-white/70 uppercase font-semibold">Processing</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 text-center border border-white/5">
                      <span className="block text-xl sm:text-2xl font-black text-emerald-300">{orderCounts.completed}</span>
                      <span className="text-[9px] text-white/70 uppercase font-semibold">Completed</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 text-center border border-white/5">
                      {(() => {
                        const rated = orders.filter((o) => o.laundryRating && o.laundryRating > 0);
                        const avg = rated.length === 0 ? 0.0 : rated.reduce((sum, o) => sum + (o.laundryRating || 0), 0) / rated.length;
                        return (
                          <>
                            <span className="block text-xl sm:text-2xl font-black text-amber-400 flex items-center justify-center gap-0.5">
                              {avg.toFixed(1)} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            </span>
                            <span className="text-[9px] text-white/70 uppercase font-semibold">Rating</span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Interactive Operational Tab Grid */}
              <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-[#104a5f]" />
                    <h3 className="text-lg font-extrabold text-[#104a5f]">Operational Queues</h3>
                  </div>

                  {/* Filter Segmented Controls */}
                  <div className="flex bg-gray-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto scrollbar-none border border-gray-200/50">
                    {([
                      { key: "pending", label: "Pending", count: orderCounts.pending },
                      { key: "active", label: "Active", count: orderCounts.active },
                      { key: "delivered", label: "Received", count: orderCounts.delivered },
                      { key: "completed", label: "Archived", count: orderCounts.completed },
                    ] as const).map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 ${
                          activeTab === tab.key
                            ? "bg-[#104a5f] text-white shadow-md font-bold"
                            : "text-gray-600 hover:text-[#104a5f]"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                            activeTab === tab.key ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
                          }`}>
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {ordersLoading ? (
                  <div className="py-16 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#104a5f] mx-auto mb-3" />
                    <p className="text-sm font-semibold">Updating queue...</p>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/20">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-semibold text-gray-700">No {activeTab} orders found</p>
                    <p className="text-xs text-gray-400 mt-1">Orders in this state will be listed here.</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                    {filteredOrders.map((order) => (
                      <div 
                        key={order.orderId} 
                        className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-[#104a5f]/20 transition-all duration-200 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-extrabold text-[#104a5f] text-sm sm:text-base">
                              Order #{order.orderId.slice(-8).toUpperCase()}
                            </span>
                            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[order.status] || ""}`}>
                              {STATUS_LABELS[order.status] || order.status}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-500 font-medium pt-1">
                            <p className="flex items-center gap-2">
                              <Package className="w-3.5 h-3.5 text-slate-400" /> 
                              <span className="text-slate-700 font-semibold">{order.serviceType || "Washing Service"}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" /> 
                              <span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}</span>
                            </p>
                            {order.customerName && (
                              <p className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-slate-400" /> 
                                <span className="truncate">{order.customerName}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="w-full mt-2 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#104a5f] hover:bg-[#1a6b8a] rounded-xl transition duration-200 shadow-sm hover:shadow cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Manage Order
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: REVIEWS */}
          {activeSection === "reviews" && (
            <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Star className="w-6 h-6 text-[#104a5f] fill-amber-500 text-amber-500" />
                <h3 className="text-lg font-extrabold text-[#104a5f]">Customer Ratings & Reviews</h3>
              </div>

              {(() => {
                const ratedOrders = orders.filter((o) => o.laundryRating && o.laundryRating > 0);
                if (ratedOrders.length === 0) {
                  return (
                    <div className="py-12 text-center text-gray-500 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/20">
                      <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="font-semibold text-gray-700">No feedback reviews yet</p>
                      <p className="text-xs text-gray-400 mt-1">Completed orders will display customer reviews here.</p>
                    </div>
                  );
                }
                const avgRating = ratedOrders.reduce((sum, o) => sum + (o.laundryRating || 0), 0) / ratedOrders.length;
                return (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6 items-center bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                      <div className="text-center md:border-r border-gray-200 md:pr-6 space-y-1">
                        <span className="text-5xl font-black text-gray-800">{avgRating.toFixed(1)}</span>
                        <div className="flex justify-center gap-1">
                          {Array.from({ length: 5 }).map((_, star) => (
                            <Star
                              key={star}
                              className={`w-5 h-5 ${
                                star < Math.round(avgRating)
                                  ? "text-amber-500 fill-amber-500"
                                  : "text-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400 block font-medium">Based on {ratedOrders.length} reviews</span>
                      </div>

                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((stars) => {
                          const count = ratedOrders.filter((o) => Math.round(o.laundryRating || 0) === stars).length;
                          const pct = (count / ratedOrders.length) * 100;
                          return (
                            <div key={stars} className="flex items-center gap-3 text-xs font-semibold text-slate-600">
                              <span className="w-12 text-right">{stars} Stars</span>
                              <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-8 text-slate-400 text-right">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* List of customer reviews */}
                    <div className="space-y-4 pt-2">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Recent Reviews</h4>
                      <div className="space-y-4">
                        {ratedOrders.map((order) => (
                          <div key={order.orderId} className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm space-y-2.5">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-800 text-xs">{order.customerName || "Verified Customer"}</span>
                                  <div className="flex">
                                    {Array.from({ length: 5 }).map((_, star) => (
                                      <Star
                                        key={star}
                                        className={`w-3.5 h-3.5 ${
                                          star < (order.laundryRating || 0)
                                            ? "text-amber-500 fill-amber-500"
                                            : "text-slate-200"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  Order #{order.orderId.slice(-8).toUpperCase()} • {order.serviceType || "Laundry Service"}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
                              </span>
                            </div>
                            {order.laundryReview && (
                              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 italic leading-relaxed">
                                "{order.laundryReview}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* SECTION: PROFILE */}
          {activeSection === "profile" && (
            <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Building2 className="w-6 h-6 text-[#104a5f]" />
                <h3 className="text-lg font-extrabold text-[#104a5f]">Business Profile</h3>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                {/* Cover Photo Banner Design */}
                <div className="h-44 w-full bg-[#104a5f]/10 relative">
                  {laundryProfile?.shopImagePath ? (
                    <img 
                      src={getImageUrl(laundryProfile.shopImagePath)} 
                      alt="Cover" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#104a5f]/30 font-bold bg-[#104a5f]/5 text-xs uppercase tracking-wider">
                      Laundry Shop Cover Photo
                    </div>
                  )}
                  
                  {/* Logo avatar floating */}
                  <div className="absolute -bottom-10 left-8 w-20 h-20 rounded-2xl overflow-hidden border-4 border-white bg-white shadow-md flex items-center justify-center">
                    <img 
                      src={getImageUrl(laundryProfile?.logoPath)} 
                      alt="Avatar" 
                      className="w-full h-full object-cover" 
                      onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                    />
                  </div>
                </div>

                <div className="pt-14 p-6 space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-extrabold text-slate-800">{laundryProfile?.laundryName}</h2>
                    {laundryProfile?.businessRegistrationNumber && (
                      <p className="text-[10px] font-bold text-[#104a5f] bg-[#104a5f]/5 px-2.5 py-1 rounded-md w-max border border-[#104a5f]/10 uppercase tracking-wider">
                        BRN: {laundryProfile.businessRegistrationNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-xs font-semibold">
                    <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                      <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg flex-shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Email Address</p>
                        <p className="font-bold text-gray-800 truncate">{laundryProfile?.contactEmail || laundryProfile?.ownerEmail || "-"}</p>
                      </div>
                    </div>

                    <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                      <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg flex-shrink-0">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Contact Number</p>
                        <p className="font-bold text-gray-800">{laundryProfile?.contactNumber || "-"}</p>
                      </div>
                    </div>

                    {laundryProfile?.alternateContactNumber && (
                      <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                        <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg flex-shrink-0">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Alternate Phone</p>
                          <p className="font-bold text-gray-800">{laundryProfile.alternateContactNumber}</p>
                        </div>
                      </div>
                    )}

                    {laundryProfile?.website && (
                      <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                        <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg flex-shrink-0">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Website</p>
                          <a href={laundryProfile.website} target="_blank" rel="noopener noreferrer" className="font-bold text-[#104a5f] hover:underline flex items-center gap-1 truncate">
                            {laundryProfile.website} <ExternalLink className="w-3.5 h-3.5 inline flex-shrink-0" />
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3 md:col-span-2">
                      <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg flex-shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Shop Address</p>
                        <p className="font-bold text-gray-800">
                          {[laundryProfile?.address, laundryProfile?.city, laundryProfile?.district, laundryProfile?.province, laundryProfile?.postalCode].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Facility Description */}
                  {laundryProfile?.description && (
                    <div className="space-y-2 border-t border-gray-100 pt-4">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Shop Description</span>
                      <p className="text-gray-600 text-xs leading-relaxed bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                        {laundryProfile.description}
                      </p>
                    </div>
                  )}

                  {/* Operating Hours */}
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Operating Hours</span>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/30">
                        <span className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Weekdays (Open)</span>
                        <span className="text-xs font-bold text-gray-700">{laundryProfile?.openingHours || "N/A"}</span>
                      </div>
                      <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/30">
                        <span className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Weekends (Close)</span>
                        <span className="text-xs font-bold text-gray-700">{laundryProfile?.closingHours || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Services Offered */}
                  {laundryProfile?.servicesOffered && (
                    <div className="space-y-3 border-t border-gray-100 pt-4">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Services Offered</span>
                      <div className="flex flex-wrap gap-2">
                        {laundryProfile.servicesOffered.split(",").map((s, idx) => (
                          <span key={idx} className="bg-[#104a5f]/5 text-[#104a5f] text-[10px] font-semibold px-2.5 py-1 rounded-md border border-[#104a5f]/10">
                            {s.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Photo Album */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#104a5f]" /> Facility Photo Album
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Logo</span>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-gray-100 bg-white flex items-center justify-center p-2">
                      <img src={getImageUrl(laundryProfile?.logoPath)} alt="Logo" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Main Storefront</span>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                      <img src={getImageUrl(laundryProfile?.shopImagePath)} alt="Shop" className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {(laundryProfile?.additionalImagePaths || []).map((path, idx) => (
                    <div key={path + idx} className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Additional {idx + 1}</span>
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                        <img src={getImageUrl(path)} alt={`Additional ${idx + 1}`} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FULL DETAILED OPERATION MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-lg font-extrabold text-[#104a5f]">Manage Order #{selectedOrder.orderId.slice(-8).toUpperCase()}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Customer: {selectedOrder.customerName || "User"}</p>
              </div>
              <button 
                onClick={() => { setSelectedOrder(null); setIsReviewing(false); }}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Header Badge */}
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Processing Status</span>
                <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${STATUS_COLORS[selectedOrder.status] || ""}`}>
                  {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                </span>
              </div>

              {/* Form Input fields for Reviewing Weight and Pricing */}
              {isReviewing ? (
                <form onSubmit={handleSubmitReview} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200/50">
                  <h4 className="font-bold text-[#104a5f] text-sm flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                    <Scale className="w-4 h-4" /> Enter Order Review Details
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Weight (kg) *</label>
                      <input
                        required
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={reviewForm.weight || ""}
                        onChange={(e) => setReviewForm({ ...reviewForm, weight: parseFloat(e.target.value) || 0 })}
                        placeholder="e.g. 4.2"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Laundry Service Cost (LKR) *</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        value={reviewForm.laundryPrice || ""}
                        onChange={(e) => setReviewForm({ ...reviewForm, laundryPrice: parseFloat(e.target.value) || 0 })}
                        placeholder="e.g. 1200"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Charge (LKR) *</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        value={reviewForm.deliveryFee || ""}
                        onChange={(e) => setReviewForm({ ...reviewForm, deliveryFee: parseFloat(e.target.value) || 0 })}
                        placeholder="e.g. 250"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-white"
                      />
                    </div>

                    <div className="flex flex-col justify-end">
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Total LKR Price</span>
                      <span className="text-lg font-black text-[#104a5f] mt-1 block">
                        LKR {((reviewForm.laundryPrice || 0) + (reviewForm.deliveryFee || 0)).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Operational Notes (Optional)</label>
                    <textarea
                      value={reviewForm.reviewNotes || ""}
                      onChange={(e) => setReviewForm({ ...reviewForm, reviewNotes: e.target.value })}
                      placeholder="Any laundry specifications (e.g. starching required, cold wash)..."
                      rows={2}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-white resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setIsReviewing(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700"
                    >
                      {submittingReview ? "Submitting..." : "Confirm Review Details"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {/* Summary of Price info if reviewed */}
                  {["REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERY_ASSIGNED", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(selectedOrder.status) && (
                    <div className="bg-[#104a5f]/5 border border-[#104a5f]/15 p-4 rounded-2xl text-xs space-y-2">
                      <h4 className="font-bold text-[#104a5f] text-sm border-b border-[#104a5f]/10 pb-1.5 uppercase tracking-wider">Reviewed Pricing details</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-slate-600 font-semibold">
                        <p>Weight: <strong className="text-slate-800">{selectedOrder.weight}kg</strong></p>
                        <p>Laundry: <strong className="text-slate-800">LKR {selectedOrder.laundryPrice?.toFixed(2)}</strong></p>
                        <p>Delivery: <strong className="text-slate-800">LKR {selectedOrder.deliveryFee?.toFixed(2)}</strong></p>
                        <p className="col-span-2 md:col-span-1 text-[#104a5f] font-black">Total: LKR {selectedOrder.totalPrice?.toFixed(2)}</p>
                      </div>
                      {selectedOrder.reviewNotes && (
                        <p className="text-[11px] text-slate-500 italic mt-1.5 pt-1.5 border-t border-[#104a5f]/10">
                          Notes: "{selectedOrder.reviewNotes}"
                        </p>
                      )}
                    </div>
                  )}

                  {/* Customer Pickup info */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/20">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Customer Profile</span>
                      <p className="text-xs font-semibold text-slate-700">{selectedOrder.customerName || "User Profile"}</p>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">{selectedOrder.customerPhone || "No telephone"}</p>
                    </div>

                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/20">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pickup Coordinates</span>
                      <p className="text-xs font-semibold text-slate-700">{selectedOrder.pickupAddress || "-"}</p>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">{selectedOrder.pickupCity}, {selectedOrder.pickupDistrict}</p>
                    </div>
                  </div>

                  {/* Driver allocation info */}
                  {selectedOrder.driverName && (
                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/20 flex items-start gap-3">
                      <Truck className="w-5 h-5 text-[#104a5f] mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assigned Delivery Driver</span>
                        <p className="text-xs font-semibold text-slate-700">{selectedOrder.driverName}</p>
                      </div>
                    </div>
                  )}

                  {/* Payment bank receipt thumbnail reference */}
                  {selectedOrder.bankReceiptName && (
                    <div className="bg-amber-50/30 border border-amber-200/50 p-4 rounded-2xl space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Customer Bank receipt uploaded</span>
                        <p className="text-xs font-semibold text-slate-700 mt-0.5">Reference No: {selectedOrder.bankReceiptName}</p>
                        {selectedOrder.paymentNotes && <p className="text-[11px] text-slate-500 italic mt-0.5">Notes: "{selectedOrder.paymentNotes}"</p>}
                      </div>

                      {/* Display receipt image if available */}
                      {selectedOrder.receiptImagePath && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Click Receipt Image to View Full-Size</span>
                          <a 
                            href={getImageUrl(selectedOrder.receiptImagePath)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block relative w-36 h-28 border rounded-xl overflow-hidden shadow-sm hover:opacity-95 transition-all bg-white"
                          >
                            <img 
                              src={getImageUrl(selectedOrder.receiptImagePath)} 
                              alt="Receipt reference document" 
                              className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-black/10 hover:bg-transparent flex items-center justify-center">
                              <Eye className="w-6 h-6 text-white drop-shadow-md" />
                            </div>
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Customer laundry rating if completed */}
                  {selectedOrder.laundryRating ? (
                    <div className="bg-emerald-50/20 border border-emerald-200/40 p-4 rounded-2xl space-y-1.5">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Customer order Feedback Rating</span>
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        Score: {selectedOrder.laundryRating} <Star className="w-4 h-4 text-amber-500 fill-amber-500 inline-block mb-0.5" />
                      </p>
                      {selectedOrder.laundryReview && (
                        <p className="text-xs text-slate-600 italic bg-white/40 p-3 rounded-xl border border-slate-100">
                          "{selectedOrder.laundryReview}"
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            {!isReviewing && (
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-end gap-3 rounded-b-3xl">
                
                {selectedOrder.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => handleReject(selectedOrder.orderId)}
                      className="px-5 py-2.5 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors text-xs border border-red-200 cursor-pointer"
                    >
                      Reject Pickup Request
                    </button>
                    <button
                      onClick={() => handleAccept(selectedOrder.orderId)}
                      className="px-5 py-2.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors text-xs shadow-sm cursor-pointer"
                    >
                      Accept Pickup Request
                    </button>
                  </>
                )}

                {selectedOrder.status === "DELIVERED" && (
                  <button
                    onClick={() => handleOpenReview(selectedOrder)}
                    className="px-5 py-2.5 bg-[#104a5f] text-white font-bold rounded-xl hover:opacity-90 transition-colors text-xs shadow-sm flex items-center gap-1.5 justify-center cursor-pointer"
                  >
                    <Scale className="w-4 h-4" /> Review & Price Laundry Order
                  </button>
                )}

                {selectedOrder.status === "REVIEWED" && (
                  <button
                    onClick={() => handleCompleteService(selectedOrder.orderId)}
                    className="px-5 py-2.5 bg-[#104a5f] text-white font-bold rounded-xl hover:opacity-90 transition-colors text-xs shadow-sm flex items-center gap-1.5 justify-center cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Complete Processing Services
                  </button>
                )}

                {selectedOrder.status === "RECEIPT_UPLOADED" && (
                  <button
                    onClick={() => handleConfirmPaymentReceipt(selectedOrder.orderId)}
                    className="px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-xs shadow-sm flex items-center gap-1.5 justify-center cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Confirm & Verify Payment Receipt
                  </button>
                )}

                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="px-5 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-all text-xs cursor-pointer"
                >
                  Close Modal
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
