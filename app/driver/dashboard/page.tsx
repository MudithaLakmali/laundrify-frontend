"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import { 
  User, 
  Truck, 
  CreditCard, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Package, 
  Navigation, 
  ClipboardList, 
  Building2, 
  Eye, 
  FileText, 
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { API_BASE } from "@/lib/auth";
import { useRequireAuth, useOrderApi } from "@/lib/hooks";
import { Order } from "@/lib/types";
import { toast } from "react-toastify";

type DriverDetails = {
  id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  licenseNumber: string;
  vehicleType: string;
  vehicleModel: string;
  vehicleNumber: string;
  phoneNumber: string;
  address: string;
  city?: string;
  district?: string;
  province?: string;
  licenseImagePath: string | null;
  vehicleImagePath: string | null;
  profileImagePath: string | null;
  verified: boolean;
  createdAt: number;
};

type DashboardSection = "profile" | "available" | "deliveries";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  ACCEPTED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  DRIVER_ASSIGNED: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  PICKED_UP: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  DELIVERED: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  REVIEWED: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  SERVICE_COMPLETED: "bg-sky-50/10 text-sky-400 border-sky-500/20",
  RECEIPT_UPLOADED: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  READY_FOR_DELIVERY: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  DELIVERY_ASSIGNED: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  DELIVERED_TO_CUSTOMER: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
  CANCELLED: "bg-slate-500/10 text-slate-400 border-slate-800",
};

const STATUS_LABELS: Record<string, string> = {
  DRIVER_ASSIGNED: "Pickup Assigned",
  PICKED_UP: "Picked Up",
  DELIVERED: "Delivered to Laundry",
  REVIEWED: "Reviewed & Priced",
  READY_FOR_DELIVERY: "Ready for Return",
  DELIVERY_ASSIGNED: "Delivery Assigned",
  DELIVERED_TO_CUSTOMER: "Delivered to Customer",
  COMPLETED: "Completed",
};

// Helper function to convert file path to URL
const getImageUrl = (path: string | null): string | null => {
  if (!path) return null;
  const normalizedPath = path.replace(/\\/g, '/');
  return `${API_BASE}/${normalizedPath}`;
};

export default function DriverDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["DRIVER"]);
  const { getAvailableOrders, getDriverOrders, assignDriverToOrder, markPickedUp, markDelivered, deliverToCustomer } = useOrderApi();

  const [driverDetails, setDriverDetails] = useState<DriverDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<DashboardSection>("available");

  // Orders state
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Profile collapsibles
  const [personalOpen, setPersonalOpen] = useState(true);
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [documentsOpen, setDocumentsOpen] = useState(false);

  useEffect(() => {
    if (!isHydrated || !isAuthorized || !user?.userId) {
      return;
    }
    const fetchDriverDetails = async () => {
      try {
        const token = localStorage.getItem("laundrifyToken");
        
        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const url = `${API_BASE}/api/driver/${user.userId}`;
        const requestHeaders = {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        const response = await fetch(url, {
          method: "GET",
          headers: requestHeaders,
        });

        if (response.status === 403) {
          throw new Error("Access forbidden. Please check your permissions or login again.");
        }

        if (response.status === 401) {
          throw new Error("Unauthorized. Your session may have expired. Please login again.");
        }

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch driver details: ${errorText || response.statusText}`);
        }

        const data = await response.json();
        setDriverDetails(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load driver details");
      } finally {
        setLoading(false);
      }
    };

    fetchDriverDetails();
  }, [isHydrated, isAuthorized, user?.userId]);

  // Fetch orders when driver details load
  const fetchAvailableOrders = async () => {
    if (!driverDetails) return;
    setOrdersLoading(true);
    try {
      const orders = await getAvailableOrders(driverDetails.city, driverDetails.district);
      setAvailableOrders(orders || []);
    } catch (err) {
      console.error("Error fetching available orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchMyOrders = async () => {
    if (!driverDetails?.id) return;
    setOrdersLoading(true);
    try {
      const orders = await getDriverOrders(driverDetails.id);
      setMyOrders(orders || []);
    } catch (err) {
      console.error("Error fetching my orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (driverDetails) {
      fetchAvailableOrders();
      fetchMyOrders();
    }
  }, [driverDetails?.id]);

  const handleAcceptDelivery = async (orderId: string) => {
    if (!driverDetails?.id) return;
    if (confirm("Accept responsibility for this laundry delivery task?")) {
      try {
        await assignDriverToOrder(orderId, driverDetails.id);
        toast.success("Delivery task accepted!");
        await fetchAvailableOrders();
        await fetchMyOrders();
        setActiveSection("deliveries");
      } catch (err) {
        console.error(err);
        toast.error("Failed to accept delivery.");
      }
    }
  };

  const handlePickup = async (orderId: string) => {
    if (confirm("Confirm that you have picked up these items from the customer?")) {
      try {
        await markPickedUp(orderId);
        toast.success("Items picked up! Head to the laundry shop.");
        await fetchMyOrders();
      } catch (err) {
        console.error(err);
        toast.error("Failed to update status.");
      }
    }
  };

  const handleDeliver = async (orderId: string) => {
    if (confirm("Confirm that items have been safely delivered to the laundry shop?")) {
      try {
        await markDelivered(orderId);
        toast.success("Safely delivered to the laundry shop!");
        await fetchMyOrders();
      } catch (err) {
        console.error(err);
        toast.error("Failed to update delivery status.");
      }
    }
  };

  const handleDeliverToCustomer = async (orderId: string) => {
    if (confirm("Confirm that processed items have been successfully returned to the customer?")) {
      try {
        await deliverToCustomer(orderId);
        toast.success("Order returned and fully completed!");
        await fetchMyOrders();
      } catch (err) {
        console.error(err);
        toast.error("Failed to update delivery status.");
      }
    }
  };

  // Categorize my orders
  const activeDeliveries = myOrders.filter((o) => ["DRIVER_ASSIGNED", "PICKED_UP", "DELIVERY_ASSIGNED"].includes(o.status));
  const completedDeliveries = myOrders.filter((o) => ["DELIVERED", "REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(o.status));

  if (!isHydrated || !isAuthorized || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-slate-950 pt-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-400" />
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 pt-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-400 mb-3" />
          <p className="text-slate-400 text-sm font-semibold">Synchronizing driver navigation...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-slate-950 pt-20 px-4">
          <div className="bg-red-950/20 border border-red-500/20 p-6 rounded-2xl max-w-md shadow-2xl text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold text-red-400">Sync Interrupted</h3>
            <p className="text-sm text-red-300/80">{error}</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center">
      <Navbar />
      
      {/* Centered Mobile App Container */}
      <div className="w-full max-w-md min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950 shadow-2xl flex flex-col pb-24 pt-20 relative">
        
        {/* Top Header App-Bar */}
        <div className="px-4 py-3.5 border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-[64px] z-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 overflow-hidden shadow-inner flex items-center justify-center flex-shrink-0">
              {driverDetails?.profileImagePath ? (
                <img 
                  src={getImageUrl(driverDetails.profileImagePath) || ""} 
                  alt="Profile" 
                  className="w-full h-full object-cover" 
                  onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                />
              ) : (
                <User className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Driver Portal</h1>
              <p className="text-sm font-black text-slate-100 truncate">{user.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {driverDetails?.verified ? (
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 flex items-center gap-1 shadow-sm uppercase tracking-wide">
                <CheckCircle className="w-2.5 h-2.5" /> Active
              </span>
            ) : (
              <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-500/20 flex items-center gap-1 shadow-sm uppercase tracking-wide">
                <Clock className="w-2.5 h-2.5 text-amber-400 animate-pulse" /> Pending
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Viewport */}
        <div className="flex-1 px-4 py-4 space-y-4">
          
          {/* SCREEN: AVAILABLE JOBS */}
          {activeSection === "available" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1">
                <div>
                  <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-sky-400" /> Available Near You
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" /> 
                    {driverDetails?.city || "Location details unavailable"}{driverDetails?.district ? `, ${driverDetails.district}` : ""}
                  </p>
                </div>
                <button
                  onClick={fetchAvailableOrders}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 transition-all cursor-pointer flex-shrink-0"
                  title="Reload list"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? "animate-spin" : ""}`} />
                </button>
              </div>

              {ordersLoading ? (
                <div className="py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Scanning local area coordinates...</p>
                </div>
              ) : availableOrders.length === 0 ? (
                <div className="py-16 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
                  <Package className="w-12 h-12 mx-auto text-slate-700 mb-3 opacity-60" />
                  <p className="font-bold text-slate-300 text-sm">No Jobs Available</p>
                  <p className="text-xs text-slate-500 mt-1 px-4">There are currently no laundry deliveries waiting in your city. Tap refresh to retry!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableOrders.map((order) => (
                    <div key={order.orderId} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 shadow-lg space-y-4 hover:border-slate-700/80 transition-all duration-200">
                      
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-extrabold text-slate-200 text-sm">
                          Order #{order.orderId.slice(-8).toUpperCase()}
                        </span>
                        {order.status === "READY_FOR_DELIVERY" ? (
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wide">
                            Return To Customer
                          </span>
                        ) : (
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wide">
                            Laundry Pickup
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 text-xs font-semibold text-slate-400">
                        {order.status === "READY_FOR_DELIVERY" ? (
                          <>
                            {order.laundryName && (
                              <div className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                                <Building2 className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Pickup Location</p>
                                  <p className="text-slate-200 mt-0.5">{order.laundryName}</p>
                                  {order.laundryAddress && <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{order.laundryAddress}</p>}
                                </div>
                              </div>
                            )}
                            {order.customerName && (
                              <div className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                                <User className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Delivery Destination</p>
                                  <p className="text-slate-200 mt-0.5">{order.customerName}</p>
                                  {order.pickupAddress && <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{order.pickupAddress}, {order.pickupCity}</p>}
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            {order.customerName && (
                              <div className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                                <User className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Pickup Customer</p>
                                  <p className="text-slate-200 mt-0.5">{order.customerName}</p>
                                  {order.pickupAddress && <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{order.pickupAddress}, {order.pickupCity}</p>}
                                </div>
                              </div>
                            )}
                            {order.laundryName && (
                              <div className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                                <Building2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Delivery Shop</p>
                                  <p className="text-slate-200 mt-0.5">{order.laundryName}</p>
                                  {order.laundryAddress && <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{order.laundryAddress}</p>}
                                </div>
                              </div>
                            )}
                          </>
                        )}
                        
                        <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-400">
                          <Truck className="w-3.5 h-3.5 text-slate-500" />
                          <span>Service Type: <strong className="text-slate-200 font-bold">{order.serviceType || "Standard"}</strong> • {order.items?.length || 0} Package items</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAcceptDelivery(order.orderId)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-sky-600 to-sky-500 hover:shadow-lg text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer"
                      >
                        <Truck className="w-4 h-4" /> Accept Delivery Job
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SCREEN: MY DELIVERIES / ACTIVE */}
          {activeSection === "deliveries" && (
            <div className="space-y-4">
              
              {/* Priority Task card Anchor if active deliveries exist */}
              {activeDeliveries.length > 0 && (
                <div className="bg-gradient-to-br from-sky-950/80 to-slate-900 border border-sky-500/30 rounded-2xl p-4 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-sky-500/20 pb-2">
                    <span className="text-[9px] bg-sky-500/15 text-sky-400 px-2 py-0.5 rounded-full font-black border border-sky-500/20 uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                      <Truck className="w-3 h-3 animate-pulse" /> Priority Task
                    </span>
                    <span className="text-xs font-extrabold text-slate-300">
                      Order #{activeDeliveries[0].orderId.slice(-8).toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeDeliveries[0].status === "DRIVER_ASSIGNED" && (
                      <div className="space-y-2 text-xs">
                        <p className="text-slate-300 font-semibold">
                          Go to customer's home to pick up the clothes:
                        </p>
                        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                          <p className="font-black text-slate-100 flex items-center gap-1.5">
                            <User className="w-4 h-4 text-sky-400" /> {activeDeliveries[0].customerName || "Customer"}
                          </p>
                          <p className="text-slate-300 flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" /> 
                            <span>{activeDeliveries[0].pickupAddress}, {activeDeliveries[0].pickupCity}</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {activeDeliveries[0].status === "PICKED_UP" && (
                      <div className="space-y-2 text-xs">
                        <p className="text-slate-300 font-semibold">
                          Deliver the picked-up clothes to the laundry shop:
                        </p>
                        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                          <p className="font-black text-slate-100 flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-purple-400" /> {activeDeliveries[0].laundryName || "Laundry"}
                          </p>
                          <p className="text-slate-300 flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" /> 
                            <span>{activeDeliveries[0].laundryAddress}</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {activeDeliveries[0].status === "DELIVERY_ASSIGNED" && (
                      <div className="space-y-2 text-xs">
                        <p className="text-slate-300 font-semibold">
                          Deliver processed clothes back to the customer:
                        </p>
                        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                          <p className="font-black text-slate-100 flex items-center gap-1.5">
                            <User className="w-4 h-4 text-emerald-400" /> {activeDeliveries[0].customerName || "Customer"}
                          </p>
                          <p className="text-slate-300 flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" /> 
                            <span>{activeDeliveries[0].pickupAddress}, {activeDeliveries[0].pickupCity}</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Quick utilities bar */}
                    <div className="grid grid-cols-2 gap-2 pt-1.5">
                      {(() => {
                        const num = activeDeliveries[0].customerPhone;
                        return num ? (
                          <a
                            href={`tel:${num}`}
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700/80 rounded-xl text-[11px] font-extrabold transition duration-200 shadow-sm"
                          >
                            <Phone className="w-3.5 h-3.5 text-sky-400" /> Call Contact
                          </a>
                        ) : (
                          <button
                            disabled
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-800/20 text-slate-500 border border-slate-800 rounded-xl text-[11px] font-bold"
                          >
                            <Phone className="w-3.5 h-3.5" /> No Phone
                          </button>
                        );
                      })()}

                      {(() => {
                        const query = activeDeliveries[0].status === "PICKED_UP"
                          ? (activeDeliveries[0].laundryAddress || "")
                          : `${activeDeliveries[0].pickupAddress || ""}, ${activeDeliveries[0].pickupCity || ""}`;
                        return (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700/80 rounded-xl text-[11px] font-extrabold transition duration-200 shadow-sm"
                          >
                            <Navigation className="w-3.5 h-3.5 text-emerald-400" /> Open Maps
                          </a>
                        );
                      })()}
                    </div>

                    {/* High tactile confirm buttons */}
                    <div className="pt-3 border-t border-slate-800/80">
                      {activeDeliveries[0].status === "DRIVER_ASSIGNED" && (
                        <button
                          onClick={() => handlePickup(activeDeliveries[0].orderId)}
                          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-lg hover:shadow-purple-500/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          <Package className="w-4 h-4 animate-bounce" /> Confirm Picked Up
                        </button>
                      )}

                      {activeDeliveries[0].status === "PICKED_UP" && (
                        <button
                          onClick={() => handleDeliver(activeDeliveries[0].orderId)}
                          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4 animate-pulse" /> Delivered to Shop
                        </button>
                      )}

                      {activeDeliveries[0].status === "DELIVERY_ASSIGNED" && (
                        <button
                          onClick={() => handleDeliverToCustomer(activeDeliveries[0].orderId)}
                          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-emerald-50 to-emerald-500 hover:shadow-lg hover:shadow-green-500/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" /> Delivered to Customer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Other assigned active items (fallback list) */}
              {activeDeliveries.length > 1 && (
                <div className="space-y-2">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Queue Backlog</h3>
                  {activeDeliveries.slice(1).map((order) => (
                    <div key={order.orderId} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-200">Order #{order.orderId.slice(-8).toUpperCase()}</p>
                        <p className="text-slate-400 text-[10px] mt-0.5">{STATUS_LABELS[order.status] || order.status}</p>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status] || ""}`}>
                        Queued
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Completed Deliveries Segment */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> Completed Jobs
                  </h3>
                  <span className="text-[10px] bg-slate-800 text-slate-400 font-bold px-2 py-0.5 rounded-full border border-slate-700">
                    {completedDeliveries.length}
                  </span>
                </div>

                {completedDeliveries.length === 0 ? (
                  <div className="py-8 text-center text-slate-500">
                    <p className="text-xs">No completed delivery records found</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[40vh] overflow-y-auto scrollbar-none pr-1">
                    {completedDeliveries.map((order) => (
                      <div key={order.orderId} className="p-3 border border-slate-850 bg-slate-950/20 rounded-xl flex items-center justify-between text-xs font-semibold">
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-slate-200 font-bold truncate">Order #{order.orderId.slice(-8).toUpperCase()}</p>
                          <p className="text-[10px] text-slate-400 font-medium truncate">
                            {order.customerName || "Customer"} → {order.laundryName || "Laundry"}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0 pl-3">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold ${STATUS_COLORS[order.status] || ""}`}>
                            {STATUS_LABELS[order.status] || order.status}
                          </span>
                          {order.totalPrice != null && order.totalPrice > 0 && (
                            <p className="text-[10px] text-slate-300 font-bold mt-1">LKR {order.totalPrice.toFixed(0)}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCREEN: MY PROFILE */}
          {activeSection === "profile" && driverDetails && (
            <div className="space-y-3">
              
              {/* Header Profile Badge */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col items-center text-center space-y-3">
                <div className="relative group w-24 h-24">
                  <img
                    src={getImageUrl(driverDetails.profileImagePath) || '/placeholder.png'}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover border-4 border-slate-800 shadow-xl"
                    onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                  />
                  <div className="absolute inset-0 rounded-full border-2 border-sky-500/20" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-200">{user.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-1.5 flex items-center justify-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-500" /> 
                    Joined {new Date(driverDetails.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
                  </p>
                </div>
              </div>

              {/* 1. Personal & Contact Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <button 
                  onClick={() => setPersonalOpen(!personalOpen)}
                  className="w-full px-4 py-3.5 bg-slate-950/20 border-b border-slate-800/40 flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4 text-sky-400" /> Personal Information
                  </span>
                  <span className="text-slate-500">{personalOpen ? "▼" : "▲"}</span>
                </button>

                {personalOpen && (
                  <div className="p-4 space-y-3.5 text-xs">
                    <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                      <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500">Contact Number</p>
                      <p className="font-bold text-slate-200 mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" /> {driverDetails.phoneNumber}
                      </p>
                    </div>

                    <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                      <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500">Mailing Address</p>
                      <p className="font-bold text-slate-200 mt-1 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" /> 
                        <span>
                          {driverDetails.address}
                          {(driverDetails.city || driverDetails.district || driverDetails.province) && (
                            <span className="block text-[10px] text-slate-400 font-medium mt-1">
                              {[driverDetails.city, driverDetails.district, driverDetails.province].filter(Boolean).join(", ")}
                            </span>
                          )}
                        </span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Vehicle Details Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <button 
                  onClick={() => setVehicleOpen(!vehicleOpen)}
                  className="w-full px-4 py-3.5 bg-slate-950/20 border-b border-slate-800/40 flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-sky-400" /> Vehicle Information
                  </span>
                  <span className="text-slate-500">{vehicleOpen ? "▼" : "▲"}</span>
                </button>

                {vehicleOpen && (
                  <div className="p-4 space-y-3.5 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                        <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Vehicle Type</p>
                        <p className="font-bold text-slate-200 mt-1 capitalize">{driverDetails.vehicleType}</p>
                      </div>
                      <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                        <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Plate Number</p>
                        <p className="font-bold text-slate-200 mt-1 font-mono">{driverDetails.vehicleNumber}</p>
                      </div>
                    </div>

                    <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                      <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">Model Description</p>
                      <p className="font-bold text-slate-200 mt-1">{driverDetails.vehicleModel}</p>
                    </div>

                    {driverDetails.vehicleImagePath && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Registered Vehicle Image</span>
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-800 bg-slate-950/20 shadow-inner">
                          <img 
                            src={getImageUrl(driverDetails.vehicleImagePath) || ""} 
                            alt="Vehicle reference" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 3. Driver Licensing Documents Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <button 
                  onClick={() => setDocumentsOpen(!documentsOpen)}
                  className="w-full px-4 py-3.5 bg-slate-950/20 border-b border-slate-800/40 flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-sky-400" /> Verification Documents
                  </span>
                  <span className="text-slate-500">{documentsOpen ? "▼" : "▲"}</span>
                </button>

                {documentsOpen && (
                  <div className="p-4 space-y-3.5 text-xs">
                    <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40">
                      <p className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">License Document ID</p>
                      <p className="font-bold text-slate-200 mt-1 font-mono tracking-wider">{driverDetails.licenseNumber}</p>
                    </div>

                    {driverDetails.licenseImagePath && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Driving License Photo Reference</span>
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-800 bg-slate-950/20 shadow-inner">
                          <img 
                            src={getImageUrl(driverDetails.licenseImagePath) || ""} 
                            alt="License reference" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "profile" && !driverDetails && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 p-4 rounded-xl text-center text-xs">
              <p className="font-bold">No driver profile found</p>
              <p className="text-[11px] text-yellow-400/80 mt-1">Your profile details could not be mapped. Please request support.</p>
            </div>
          )}
        </div>

        {/* Bottom Tab Bar (Sticky) */}
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 max-w-md mx-auto flex items-center justify-around py-3 px-2 shadow-2xl rounded-t-2xl">
          <button
            onClick={() => { setActiveSection("available"); fetchAvailableOrders(); }}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition cursor-pointer relative ${
              activeSection === "available" ? "text-sky-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Navigation className="w-5 h-5" />
            <span className="text-[10px] font-extrabold">Available</span>
            {availableOrders.length > 0 && (
              <span className="absolute -top-1.5 -right-1 bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full animate-bounce shadow-sm">
                {availableOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSection("deliveries"); fetchMyOrders(); }}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition cursor-pointer relative ${
              activeSection === "deliveries" ? "text-sky-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="text-[10px] font-extrabold">My Jobs</span>
            {activeDeliveries.length > 0 && (
              <span className="absolute -top-1.5 -right-1 bg-sky-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-sm">
                {activeDeliveries.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSection("profile")}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition cursor-pointer ${
              activeSection === "profile" ? "text-sky-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-extrabold">Profile</span>
          </button>
        </div>
        
      </div>
    </div>
  );
}
