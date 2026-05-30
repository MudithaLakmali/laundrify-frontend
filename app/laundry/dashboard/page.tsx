"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import { User, Mail, Building2, Phone, MapPin, Image as ImageIcon, ClipboardList } from "lucide-react";
import { API_BASE } from "@/lib/auth";
import { useRequireAuth } from "@/lib/hooks";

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

type LaundryOrder = {
  id: string;
  userId: string;
  laundryId: string;
  driverId?: string;
  items: string[];
  serviceType: string;
  price: number;
  status: string;
  paymentStatus: string;
  pickupTimestamp: number;
  deliveryTimestamp: number;
  createdAt: number;
};

type DashboardSection = "profile" | "orders";

const imageUrlFromPath = (path?: string) => {
  if (!path) return null;
  const normalized = path.replace(/\\/g, "/");
  return `${API_BASE}/${normalized}`;
};

const LaundryDashboard = () => {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["LAUNDRY"]);
  const [activeSection, setActiveSection] = useState<DashboardSection>("profile");
  const [laundryProfile, setLaundryProfile] = useState<LaundryProfile | null>(null);
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    const fetchLaundryOrders = async () => {
      if (!laundryProfile?.id) return;

      setOrdersLoading(true);
      try {
        const token = localStorage.getItem("laundrifyToken");
        const response = await fetch(`${API_BASE}/api/orders/laundry/${laundryProfile.id}`, {
          headers: {
            "Authorization": token ? `Bearer ${token}` : "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await response.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching laundry orders:", err);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchLaundryOrders();
  }, [laundryProfile?.id]);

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
              <div className="bg-[#0F2D20] text-white px-6 py-3 rounded-lg shadow-md">
                <span className="font-semibold">{laundryProfile?.verified ? "Verified Laundry" : "Laundry Owner"}</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[260px_1fr] gap-6">
            <aside className="bg-[#FEFEFE]/50 backdrop-blur-sm rounded-2xl shadow-lg p-4 border border-[#0F2D20]/10 h-fit">
              <button
                onClick={() => setActiveSection("profile")}
                className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition ${
                  activeSection === "profile" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <User className="w-4 h-4" /> Profile
                </span>
              </button>
              <button
                onClick={() => setActiveSection("orders")}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === "orders" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <ClipboardList className="w-4 h-4" /> Orders
                </span>
              </button>
            </aside>

            <section className="space-y-6">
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

              {activeSection === "orders" && (
                <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
                  <div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
                    <div className="bg-[#B1CBC9] p-3 rounded-full">
                      <ClipboardList className="w-6 h-6 text-[#0F2D20]" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Laundry Orders</h2>
                  </div>

                  {ordersLoading ? (
                    <p className="text-sm text-[#0F2D20]/70">Loading orders...</p>
                  ) : orders.length === 0 ? (
                    <p className="text-sm text-[#0F2D20]/70">No orders found for this laundry yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((order) => (
                        <div key={order.id} className="bg-white/60 border rounded-lg p-4">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <p className="font-semibold text-[#0F2D20]">Order #{order.id}</p>
                            <span className="text-xs px-2 py-1 rounded bg-[#0F2D20] text-white">{order.status}</span>
                          </div>
                          <div className="mt-2 text-sm text-[#0F2D20]/80 grid md:grid-cols-3 gap-2">
                            <p>Service: {order.serviceType || "-"}</p>
                            <p>Price: LKR {order.price ?? 0}</p>
                            <p>Payment: {order.paymentStatus || "-"}</p>
                          </div>
                          <p className="mt-2 text-sm text-[#0F2D20]/80">Items: {(order.items || []).join(", ") || "-"}</p>
                          <p className="mt-1 text-xs text-[#0F2D20]/60">
                            Created: {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default LaundryDashboard;
