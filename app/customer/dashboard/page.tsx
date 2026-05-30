"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/app/components/navbar";
import { useOrderApi, useProfileApi, useRequireAuth } from "@/lib/hooks";
import { Order, LaundryProfile, User } from "@/lib/types";
import OrderCard from "./components/OrderCard";
import LaundryCard from "./components/LaundryCard";
import OrderDetailsModal from "./components/OrderDetailsModal";
import { Search, MapPin, Package, Store, Mail, Phone, ShieldCheck, Sparkles, User as UserIcon, Calendar, Building2 } from "lucide-react";
import { toast } from "react-toastify";

export default function CustomerDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["CUSTOMER"]);
  const { getCustomerOrders, createOrder, getOrder } = useOrderApi();
  const { getAllLaundries, searchLaundries, getUserProfile } = useProfileApi();

  const [profile, setProfile] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [laundries, setLaundries] = useState<LaundryProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "completed">("all");
  const [activeSection, setActiveSection] = useState<"activity" | "bookings" | "profile">("activity");

  // Search state
  const [query, setQuery] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const filteredOrders = useMemo(() => {
    switch (activeFilter) {
      case "active":
        return orders.filter((o) => !["COMPLETED", "REJECTED", "CANCELLED"].includes(o.status));
      case "completed":
        return orders.filter((o) => ["COMPLETED", "REJECTED", "CANCELLED"].includes(o.status));
      default:
        return orders;
    }
  }, [orders, activeFilter]);

  const filteredLaundries = useMemo(() => {
    return laundries;
  }, [laundries]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [placingFor, setPlacingFor] = useState<LaundryProfile | null>(null);
  const [placing, setPlacing] = useState(false);

  // Place order form state
  const [orderForm, setOrderForm] = useState({
    serviceType: "",
    pickupAddress: "",
    pickupCity: "",
    pickupDistrict: "",
    notes: "",
  });

  const loadData = async () => {
    if (!user?.userId) return;
    try {
      const uProfile = await getUserProfile(user.userId);
      setProfile(uProfile);

      const o = await getCustomerOrders(user.userId);
      setOrders(o || []);

      const locationParams = uProfile ? {
        city: uProfile.city,
        district: uProfile.district,
        province: uProfile.province,
      } : undefined;

      const l = await getAllLaundries(locationParams);
      setLaundries(l || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await loadData();
      setLoading(false);
    };
    load();
  }, [user?.userId]);

  // Call API whenever search query (name/service) or location query changes (real-time unified search)
  useEffect(() => {
    if (!user?.userId) return;
    
    const delayDebounceFn = setTimeout(async () => {
      const activeQuery = query.trim();
      const activeLocation = searchCity.trim();

      if (activeQuery || activeLocation) {
        try {
          setLoading(true);
          const results = await searchLaundries(activeQuery, activeLocation);
          setLaundries(results || []);
        } catch (e) {
          console.error("Unified keystroke search failed:", e);
        } finally {
          setLoading(false);
        }
      } else {
        // Reload default location-based laundries when both inputs are cleared
        const uProfile = await getUserProfile(user.userId);
        const locationParams = uProfile ? {
          city: uProfile.city,
          district: uProfile.district,
          province: uProfile.province,
        } : undefined;
        const l = await getAllLaundries(locationParams);
        setLaundries(l || []);
      }
    }, 250); // 250ms debounce for typing responsiveness

    return () => clearTimeout(delayDebounceFn);
  }, [query, searchCity, user?.userId]);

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

  const handleOpenOrder = async (order: Order) => {
    try {
      const fresh = await getOrder(order.orderId);
      setSelectedOrder(fresh || order);
    } catch (e) {
      setSelectedOrder(order);
    }
  };

  const handlePlaceOrder = (laundry: LaundryProfile) => {
    // Pre-fill service from laundry's offered services
    const services = laundry.servicesOffered?.split(",").map((s) => s.trim()).filter(Boolean) || [];
    setOrderForm({
      serviceType: services[0] || "Washing",
      pickupAddress: profile?.address || "",
      pickupCity: profile?.city || "",
      pickupDistrict: profile?.district || "",
      notes: "",
    });
    setPlacingFor(laundry);
  };

  const handleSubmitPlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placingFor || !user) return;
    setPlacing(true);

    try {
      const laundryId = placingFor.laundryId || placingFor.id;
      if (!laundryId) {
        throw new Error("Selected laundry has no id");
      }

      const req = {
        userId: user.userId,
        laundryId,
        pickupAddress: orderForm.pickupAddress,
        pickupCity: orderForm.pickupCity,
        pickupDistrict: orderForm.pickupDistrict,
        pickupDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        serviceType: orderForm.serviceType,
        paymentMethod: "CASH" as const,
        items: [{ service: orderForm.serviceType || "Washing", quantity: 1, notes: orderForm.notes }],
      };
      const newOrder = await createOrder(req);
      // Refresh orders
      if (user?.userId) {
        const o = await getCustomerOrders(user.userId);
        setOrders(o || []);
      }
      setPlacingFor(null);
      setSelectedOrder(newOrder);
    } catch (err) {
      console.error(err);
    } finally {
      setPlacing(false);
    }
  };

  const handleSearchByCity = async () => {
    if (!searchCity.trim()) return;
    try {
      setLoading(true);
      const results = await searchLaundries(searchCity);
      setLaundries(results || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Parse services from laundry
  const availableServices = placingFor?.servicesOffered?.split(",").map((s) => s.trim()).filter(Boolean) || ["Washing", "Ironing", "Dry Cleaning"];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-[#f0f7f9] to-[#e1edf1]">
      <Navbar />
      <div className="flex flex-col lg:flex-row pt-24 px-6 pb-12 gap-8 max-w-7xl mx-auto">
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-64 space-y-4 flex-shrink-0">
          <div className="bg-white/80 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-white/20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#104a5f] to-[#1a6b8a] flex items-center justify-center text-white font-bold text-base shadow-sm border">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-bold text-[#104a5f] truncate">
                  {user?.name || "Customer"}
                </h2>
                <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold border border-emerald-100 flex items-center gap-1 w-fit mt-0.5">
                  <ShieldCheck className="w-2.5 h-2.5" /> Verified
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 space-y-1.5">
            <button
              onClick={() => setActiveSection("activity")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "activity"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <span>My Activity</span>
            </button>
            
            <button
              onClick={() => setActiveSection("bookings")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "bookings"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <Package className="w-4 h-4 flex-shrink-0" />
              <span>My Bookings</span>
              {orders.filter(o => !["COMPLETED", "REJECTED", "CANCELLED"].includes(o.status)).length > 0 && (
                <span className="ml-auto bg-amber-500 text-white text-[9px] px-2 py-0.5 rounded-full">
                  {orders.filter(o => !["COMPLETED", "REJECTED", "CANCELLED"].includes(o.status)).length}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setActiveSection("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeSection === "profile"
                  ? "bg-[#104a5f] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#104a5f]"
              }`}
            >
              <UserIcon className="w-4 h-4 flex-shrink-0" />
              <span>My Profile</span>
            </button>
          </div>
        </aside>

        {/* Main Content viewport */}
        <main className="flex-1 min-w-0">
          {activeSection === "activity" && (
            <div className="space-y-6">
              {/* 1. Welcome Stats Banner */}
              <div className="bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] rounded-2xl shadow-xl p-6 text-white border border-white/10 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none flex items-center justify-center">
                  <Sparkles className="w-64 h-64" />
                </div>
                <div className="relative z-10">
                  <h1 className="text-2xl sm:text-3xl font-black font-[Changa_One] tracking-wide mb-1">
                    Laundryfy Hub
                  </h1>
                  <p className="text-white/80 text-sm font-medium">
                    Schedule pickups, track cleaning progression, and review services.
                  </p>

                  <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-white/10">
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/5">
                      <span className="block text-2xl font-black">{orders.length}</span>
                      <span className="text-[10px] text-white/70 uppercase font-semibold">Total Bookings</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/5">
                      <span className="block text-2xl font-black">
                        {orders.filter(o => !["COMPLETED", "REJECTED", "CANCELLED"].includes(o.status)).length}
                      </span>
                      <span className="text-[10px] text-white/70 uppercase font-semibold">Active Orders</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/5">
                      <span className="block text-2xl font-black">
                        LKR {orders.filter(o => o.status === "COMPLETED").reduce((sum, o) => sum + (o.totalPrice || 0), 0).toFixed(0)}
                      </span>
                      <span className="text-[10px] text-white/70 uppercase font-semibold">Total Spent</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Search Option Card */}
              <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-4">
                <h3 className="font-extrabold text-sm text-[#104a5f] flex items-center gap-2">
                  <Search className="w-4 h-4" /> Search Laundries
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search by name or service..."
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition duration-200 placeholder-gray-400 font-semibold"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        value={searchCity}
                        onChange={(e) => setSearchCity(e.target.value)}
                        placeholder="City or district..."
                        className="w-full pl-9 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition duration-200 placeholder-gray-400 font-semibold"
                      />
                      <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                    <button
                      onClick={handleSearchByCity}
                      className="px-4 bg-[#104a5f] hover:bg-[#1a6b8a] text-white rounded-xl shadow-sm hover:shadow transition duration-200 flex items-center justify-center cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Nearby Available Laundries Grid */}
              <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <Store className="w-5 h-5 text-[#104a5f]" />
                  <h3 className="text-base font-extrabold text-[#104a5f]">Available Shops Nearby</h3>
                </div>
                {filteredLaundries.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center py-8 bg-gray-50/30 rounded-xl border border-dashed">No shops found near you</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredLaundries.map((l) => (
                      <LaundryCard key={l.laundryId || l.id || l.laundryName} laundry={l} onOrder={handlePlaceOrder} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "bookings" && (
            <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#104a5f]" />
                  <h3 className="text-lg font-extrabold text-[#104a5f]">Your Bookings</h3>
                </div>

                {/* Filter Segmented Controls */}
                <div className="flex bg-gray-100 p-1 rounded-xl w-fit border border-gray-200/50">
                  {(["all", "active", "completed"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveFilter(tab)}
                      className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 capitalize cursor-pointer ${
                        activeFilter === tab
                          ? "bg-[#104a5f] text-white shadow-md"
                          : "text-gray-600 hover:text-[#104a5f]"
                      }`}
                    >
                      {tab === "all" ? "All" : tab === "active" ? "Active" : "Past"}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#104a5f] mx-auto mb-3" />
                  <p className="text-sm font-semibold">Fetching laundry records...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-gray-500 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/20">
                  <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-semibold text-gray-700">No {activeFilter} orders found</p>
                  <p className="text-xs text-gray-400 mt-1">Browse available shops and place your booking!</p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                  {filteredOrders.map((o) => (
                    <OrderCard key={o.orderId} order={o} onOpen={handleOpenOrder} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === "profile" && (
            <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/20 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <UserIcon className="w-6 h-6 text-[#104a5f]" />
                <h3 className="text-lg font-extrabold text-[#104a5f]">Personal Information</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6 text-sm">
                <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Full Name</p>
                    <p className="font-bold text-gray-800">{user?.name || `${profile?.firstName || ""} ${profile?.lastName || ""}` || "-"}</p>
                  </div>
                </div>

                <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Email Address</p>
                    <p className="font-bold text-gray-800">{profile?.email || user?.email || "-"}</p>
                  </div>
                </div>

                {profile?.address && (
                  <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3 md:col-span-2">
                    <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Home Address</p>
                      <p className="font-bold text-gray-800">
                        {[profile.address, profile.city, profile.district, profile.province, profile.postalCode].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">City / District</p>
                    <p className="font-bold text-gray-800">{profile?.city || "-"} / {profile?.district || "-"}</p>
                  </div>
                </div>

                <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-[#104a5f]/5 text-[#104a5f] rounded-lg">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">Account Type</p>
                    <p className="font-bold text-emerald-600 flex items-center gap-1.5 uppercase text-xs">
                      <ShieldCheck className="w-4 h-4" /> {user?.role || "CUSTOMER"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => toast.info("Profile editing is managed during registrations.")}
                  className="px-6 py-2.5 bg-[#104a5f] hover:bg-[#1a6b8a] text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition duration-200 cursor-pointer"
                >
                  Edit Information
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Order Details Modal */}
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onAction={loadData} />

      {/* Place Order Modal */}
      {placingFor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setPlacingFor(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-[#104a5f]">Request Service</h4>
                  <p className="text-sm text-gray-500 mt-0.5">at {placingFor.laundryName}</p>
                </div>
                <button onClick={() => setPlacingFor(null)} className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">✕</button>
              </div>
            </div>

            <form onSubmit={handleSubmitPlaceOrder} className="p-6 space-y-4">
              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Service Type</label>
                <select
                  value={orderForm.serviceType}
                  onChange={(e) => setOrderForm({ ...orderForm, serviceType: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition bg-white"
                >
                  {availableServices.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Pickup Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pickup Address *</label>
                <input
                  required
                  value={orderForm.pickupAddress}
                  onChange={(e) => setOrderForm({ ...orderForm, pickupAddress: e.target.value })}
                  placeholder="Enter your pickup address"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition"
                />
              </div>

              {/* City & District */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                  <input
                    required
                    value={orderForm.pickupCity}
                    onChange={(e) => setOrderForm({ ...orderForm, pickupCity: e.target.value })}
                    placeholder="City"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">District</label>
                  <input
                    value={orderForm.pickupDistrict}
                    onChange={(e) => setOrderForm({ ...orderForm, pickupDistrict: e.target.value })}
                    placeholder="District"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optional)</label>
                <textarea
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                  placeholder="Any special instructions..."
                  rows={2}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPlacingFor(null)}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={placing}
                  className="px-5 py-2.5 bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] text-white rounded-xl text-sm font-medium hover:shadow-lg transition disabled:opacity-50"
                >
                  {placing ? "Placing..." : "Place Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
