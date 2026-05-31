"use client";

import { useEffect, useState } from "react";
import Navbar from "@/app/components/navbar";
import {
  Shield,
  User,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Star,
  Eye,
  Clock,
  Smartphone,
  MapPin,
  Mail,
  FileText,
  Ban,
  RefreshCw,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Percent,
  Check
} from "lucide-react";
import { useRequireAuth, useAdminApi } from "@/lib/hooks";
import {
  LaundryProfile,
  DriverProfile,
  AdminModerationLaundry,
  AdminModerationDriver,
  LaundryRating,
  DriverRating
} from "@/lib/types";

export default function AdminDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["ADMIN"]);
  const adminApi = useAdminApi();

  // Navigation
  const [activeTab, setActiveTab] = useState<"overview" | "requests" | "laundries" | "drivers">("overview");

  // Data States
  const [pendingLaundries, setPendingLaundries] = useState<LaundryProfile[]>([]);
  const [pendingDrivers, setPendingDrivers] = useState<DriverProfile[]>([]);
  const [laundriesModeration, setLaundriesModeration] = useState<AdminModerationLaundry[]>([]);
  const [driversModeration, setDriversModeration] = useState<AdminModerationDriver[]>([]);
  
  // Search & Filter
  const [laundrySearch, setLaundrySearch] = useState("");
  const [driverSearch, setDriverSearch] = useState("");

  // Modals & Details
  const [selectedLaundryRequest, setSelectedLaundryRequest] = useState<LaundryProfile | null>(null);
  const [selectedDriverRequest, setSelectedDriverRequest] = useState<DriverProfile | null>(null);
  const [viewLaundryReviews, setViewLaundryReviews] = useState<AdminModerationLaundry | null>(null);
  const [viewDriverReviews, setViewDriverReviews] = useState<AdminModerationDriver | null>(null);

  // Stats
  const [stats, setStats] = useState({
    pendingRequests: 0,
    activeLaundries: 0,
    activeDrivers: 0,
    bannedLaundries: 0,
    bannedDrivers: 0,
    lowRatedReviewsCount: 0
  });

  const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";

  // Construct absolute image URL
  const getImageUrl = (path?: string) => {
    if (!path) return "/placeholder.png";
    return `${apiBase}/${path.replace(/\\/g, "/")}`;
  };

  const loadData = async () => {
    try {
      // 1. Load pending registrations
      const regResponse = await adminApi.getPendingRegistrations();
      if (regResponse && regResponse.success) {
        setPendingLaundries(regResponse.laundries || []);
        setPendingDrivers(regResponse.drivers || []);
      }

      // 2. Load Moderation list
      const laundriesList = await adminApi.getLaundriesModeration();
      const driversList = await adminApi.getDriversModeration();
      
      setLaundriesModeration(laundriesList || []);
      setDriversModeration(driversList || []);

      // Calculate Stats
      const pendingCount = (regResponse?.laundries?.length || 0) + (regResponse?.drivers?.length || 0);
      const actLaundries = laundriesList.filter(l => l.laundry.verified && !l.laundry.banned).length;
      const banLaundries = laundriesList.filter(l => l.laundry.banned).length;
      
      const actDrivers = driversList.filter(d => d.driver.verified && !d.driver.banned).length;
      const banDrivers = driversList.filter(d => d.driver.banned).length;

      // Bad reviews count (rating <= 2)
      let badReviews = 0;
      laundriesList.forEach(l => {
        badReviews += l.reviews.filter(r => r.rating <= 2.5).length;
      });
      driversList.forEach(d => {
        badReviews += d.reviews.filter(r => r.rating <= 2.5).length;
      });

      setStats({
        pendingRequests: pendingCount,
        activeLaundries: actLaundries,
        activeDrivers: actDrivers,
        bannedLaundries: banLaundries,
        bannedDrivers: banDrivers,
        lowRatedReviewsCount: badReviews
      });

    } catch (e) {
      console.error("Error loading admin details: ", e);
    }
  };

  useEffect(() => {
    if (isAuthorized && user) {
      loadData();
    }
  }, [isAuthorized, user]);

  // Actions
  const handleApproveLaundry = async (id: string) => {
    if (confirm("Are you sure you want to APPROVE this laundry registration request?")) {
      await adminApi.approveLaundry(id);
      setSelectedLaundryRequest(null);
      loadData();
    }
  };

  const handleRejectLaundry = async (id: string) => {
    if (confirm("Are you sure you want to REJECT and DELETE this laundry registration request? This cannot be undone.")) {
      await adminApi.rejectLaundry(id);
      setSelectedLaundryRequest(null);
      loadData();
    }
  };

  const handleApproveDriver = async (id: string) => {
    if (confirm("Are you sure you want to APPROVE this driver registration request?")) {
      await adminApi.approveDriver(id);
      setSelectedDriverRequest(null);
      loadData();
    }
  };

  const handleRejectDriver = async (id: string) => {
    if (confirm("Are you sure you want to REJECT and DELETE this driver registration request? This cannot be undone.")) {
      await adminApi.rejectDriver(id);
      setSelectedDriverRequest(null);
      loadData();
    }
  };

  const handleToggleLaundryBan = async (laundryId: string, isBanned: boolean) => {
    const action = isBanned ? "UNBAN" : "BAN";
    const msg = isBanned 
      ? "Are you sure you want to unban this laundry? They will be able to log in and show up in customer searches again."
      : "Are you sure you want to BAN this laundry based on reviews? Banning will immediately block their login and hide them from customer results.";
    
    if (confirm(msg)) {
      if (isBanned) {
        await adminApi.unbanLaundry(laundryId);
      } else {
        await adminApi.banLaundry(laundryId);
      }
      setViewLaundryReviews(null);
      loadData();
    }
  };

  const handleToggleDriverBan = async (driverId: string, isBanned: boolean) => {
    const action = isBanned ? "UNBAN" : "BAN";
    const msg = isBanned 
      ? "Are you sure you want to unban this driver? They will be able to log in and accept deliveries again."
      : "Are you sure you want to BAN this driver based on reviews? Banning will immediately disable their login and remove them from active operations.";
    
    if (confirm(msg)) {
      if (isBanned) {
        await adminApi.unbanDriver(driverId);
      } else {
        await adminApi.banDriver(driverId);
      }
      setViewDriverReviews(null);
      loadData();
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

  // Filter lists
  const filteredLaundries = laundriesModeration.filter(l => 
    l.laundry.laundryName.toLowerCase().includes(laundrySearch.toLowerCase()) ||
    (l.laundry.city || "").toLowerCase().includes(laundrySearch.toLowerCase())
  );

  const filteredDrivers = driversModeration.filter(d => 
    `${d.driver.firstName} ${d.driver.lastName}`.toLowerCase().includes(driverSearch.toLowerCase()) ||
    (d.driver.city || "").toLowerCase().includes(driverSearch.toLowerCase())
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50/50 pt-24 pb-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#104a5f]/10 rounded-xl">
                <Shield className="w-8 h-8 text-[#104a5f]" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#104a5f]">Admin Control Hub</h1>
                <p className="text-slate-500 text-sm md:text-base">Review registrations, manage profiles, and moderate quality feedback.</p>
              </div>
            </div>
            <button 
              onClick={loadData}
              className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#104a5f] bg-[#104a5f]/5 rounded-xl hover:bg-[#104a5f]/10 transition-colors self-start md:self-auto"
            >
              <RefreshCw className={`w-4 h-4 ${adminApi.loading ? "animate-spin" : ""}`} />
              Sync Realtime Data
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Approvals</span>
                <h3 className="text-2xl font-black text-amber-500 mt-1">{stats.pendingRequests}</h3>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl text-amber-500">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Laundries</span>
                <h3 className="text-2xl font-black text-emerald-600 mt-1">{stats.activeLaundries}</h3>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Drivers</span>
                <h3 className="text-2xl font-black text-[#104a5f] mt-1">{stats.activeDrivers}</h3>
              </div>
              <div className="p-3 bg-[#104a5f]/5 rounded-xl text-[#104a5f]">
                <User className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Low Ratings Flagged</span>
                <h3 className="text-2xl font-black text-red-500 mt-1">{stats.lowRatedReviewsCount}</h3>
              </div>
              <div className="p-3 bg-red-50 rounded-xl text-red-500">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-2 scrollbar-none">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-5 py-3 font-semibold text-sm rounded-t-xl transition-all whitespace-nowrap ${
                activeTab === "overview"
                  ? "border-b-2 border-[#104a5f] text-[#104a5f] bg-[#104a5f]/5"
                  : "text-slate-500 hover:text-[#104a5f]"
              }`}
            >
              System Overview
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={`px-5 py-3 font-semibold text-sm rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 ${
                activeTab === "requests"
                  ? "border-b-2 border-[#104a5f] text-[#104a5f] bg-[#104a5f]/5"
                  : "text-slate-500 hover:text-[#104a5f]"
              }`}
            >
              Registration Requests
              {stats.pendingRequests > 0 && (
                <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {stats.pendingRequests}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("laundries")}
              className={`px-5 py-3 font-semibold text-sm rounded-t-xl transition-all whitespace-nowrap ${
                activeTab === "laundries"
                  ? "border-b-2 border-[#104a5f] text-[#104a5f] bg-[#104a5f]/5"
                  : "text-slate-500 hover:text-[#104a5f]"
              }`}
            >
              Laundry Moderation
            </button>
            <button
              onClick={() => setActiveTab("drivers")}
              className={`px-5 py-3 font-semibold text-sm rounded-t-xl transition-all whitespace-nowrap ${
                activeTab === "drivers"
                  ? "border-b-2 border-[#104a5f] text-[#104a5f] bg-[#104a5f]/5"
                  : "text-slate-500 hover:text-[#104a5f]"
              }`}
            >
              Driver Moderation
            </button>
          </div>

          {/* TAB: SYSTEM OVERVIEW */}
          {activeTab === "overview" && (
            <div className="grid md:grid-cols-3 gap-6">
              {/* Profile Overview Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm col-span-1">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Admin Session</h3>
                <div className="flex items-center gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="w-12 h-12 rounded-full bg-[#104a5f] text-white font-extrabold flex items-center justify-center text-lg uppercase shadow-sm">
                    {user.name ? user.name.slice(0, 2) : "AD"}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{user.name || "Administrator"}</h4>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                    <span className="text-slate-500">Security Clearance</span>
                    <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs uppercase font-mono">System Admin</span>
                  </div>
                  <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                    <span className="text-slate-500">Host Server</span>
                    <span className="font-semibold text-slate-600 font-mono text-xs">localhost:8080</span>
                  </div>
                  <div className="flex justify-between text-sm py-1">
                    <span className="text-slate-500">Node Status</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Navigation Panel */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-slate-800 mb-2">Shortcuts & Control Desk</h3>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div 
                    onClick={() => setActiveTab("requests")}
                    className="p-4 rounded-xl border border-slate-100 hover:border-amber-200 bg-amber-50/10 hover:bg-amber-50/30 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-800">Pending Registrations</h4>
                      <span className="bg-amber-100 text-amber-600 text-xs font-bold px-2 py-0.5 rounded-full">{stats.pendingRequests}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3">Review credentials, vehicle photos, and business registration numbers.</p>
                    <span className="text-xs font-bold text-amber-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                      Go to requests <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div 
                    onClick={() => setActiveTab("laundries")}
                    className="p-4 rounded-xl border border-slate-100 hover:border-emerald-200 bg-emerald-50/10 hover:bg-emerald-50/30 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-800">Moderate Laundries</h4>
                      <span className="bg-emerald-100 text-emerald-600 text-xs font-bold px-2 py-0.5 rounded-full">{stats.activeLaundries} Active</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3">Filter reviews, examine service ratings, and disable sub-standard accounts.</p>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                      Open moderation <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div 
                    onClick={() => setActiveTab("drivers")}
                    className="p-4 rounded-xl border border-slate-100 hover:border-[#104a5f]/20 bg-[#104a5f]/5 hover:bg-[#104a5f]/10 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-800">Moderate Drivers</h4>
                      <span className="bg-[#104a5f]/10 text-[#104a5f] text-xs font-bold px-2 py-0.5 rounded-full">{stats.activeDrivers} Active</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3">Review driver rating history, track customer complaints, and ban drivers.</p>
                    <span className="text-xs font-bold text-[#104a5f] flex items-center gap-1 group-hover:gap-2 transition-all">
                      Open moderation <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="p-4 rounded-xl border border-red-100 bg-red-50/5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-slate-800">Flagged Incidents</h4>
                        <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{stats.lowRatedReviewsCount} Low Ratings</span>
                      </div>
                      <p className="text-xs text-slate-400">Reviews below 3 stars require administrative moderation and checking immediately.</p>
                    </div>
                    <span className="text-xs text-slate-400 mt-3 font-medium">Banned accounts: {stats.bannedDrivers + stats.bannedLaundries}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: REGISTRATION REQUESTS */}
          {activeTab === "requests" && (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Laundry Requests */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <h3 className="text-lg font-bold text-slate-800">Laundry Applications</h3>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                    {pendingLaundries.length} Pending
                  </span>
                </div>

                {pendingLaundries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/30">
                    <Check className="w-8 h-8 text-emerald-500 mb-2 bg-emerald-50 p-1.5 rounded-full border border-emerald-100" />
                    <p className="text-slate-500 font-bold text-sm">All Laundry requests cleared!</p>
                    <p className="text-slate-400 text-xs mt-1">No pending laundry sign-ups.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingLaundries.map(laundry => (
                      <div 
                        key={laundry.id} 
                        className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-white transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl border border-slate-200 overflow-hidden bg-white flex items-center justify-center flex-shrink-0">
                            <img 
                              src={getImageUrl(laundry.logoPath)} 
                              alt={laundry.laundryName} 
                              className="w-full h-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm group-hover:text-[#104a5f] transition-all">{laundry.laundryName}</h4>
                            <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#104a5f]" />
                              {laundry.city}, {laundry.district}
                            </p>
                            <p className="text-slate-400 text-[10px] mt-0.5">Owner: {laundry.ownerFirstName} ({laundry.ownerEmail})</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedLaundryRequest(laundry)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#104a5f] bg-[#104a5f]/5 rounded-lg hover:bg-[#104a5f]/10 transition-colors w-full md:w-auto justify-center"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Review Documents
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Driver Requests */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    <h3 className="text-lg font-bold text-slate-800">Driver Applications</h3>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                    {pendingDrivers.length} Pending
                  </span>
                </div>

                {pendingDrivers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/30">
                    <Check className="w-8 h-8 text-emerald-500 mb-2 bg-emerald-50 p-1.5 rounded-full border border-emerald-100" />
                    <p className="text-slate-500 font-bold text-sm">All Driver requests cleared!</p>
                    <p className="text-slate-400 text-xs mt-1">No pending driver sign-ups.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingDrivers.map(driver => (
                      <div 
                        key={driver.id} 
                        className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-white transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-full border border-slate-200 overflow-hidden bg-white flex items-center justify-center flex-shrink-0">
                            <img 
                              src={getImageUrl(driver.profileImagePath)} 
                              alt={driver.firstName} 
                              className="w-full h-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm group-hover:text-[#104a5f] transition-all">{driver.firstName} {driver.lastName}</h4>
                            <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#104a5f]" />
                              {driver.city}, {driver.province}
                            </p>
                            <p className="text-slate-400 text-[10px] mt-0.5">Vehicle: {driver.vehicleType} • {driver.vehicleModel}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedDriverRequest(driver)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#104a5f] bg-[#104a5f]/5 rounded-lg hover:bg-[#104a5f]/10 transition-colors w-full md:w-auto justify-center"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Review Documents
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: LAUNDRY MODERATION */}
          {activeTab === "laundries" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Laundry Moderation</h3>
                  <p className="text-xs text-slate-400">Ban sub-standard service laundries or unban compliant businesses.</p>
                </div>

                <div className="relative w-full sm:w-72">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search by laundry or city..."
                    value={laundrySearch}
                    onChange={(e) => setLaundrySearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#104a5f] bg-slate-50/50"
                  />
                </div>
              </div>

              {filteredLaundries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500 border border-slate-100 rounded-xl bg-slate-50/20">
                  <AlertTriangle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="font-bold text-sm">No laundries matching search.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                        <th className="p-4">Laundry Profile</th>
                        <th className="p-4">Registration / Tax ID</th>
                        <th className="p-4">Average Rating</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Moderation Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLaundries.map(item => {
                        const { laundry, averageRating, totalRatings } = item;
                        return (
                          <tr key={laundry.id} className="hover:bg-slate-50/30 transition-all">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-slate-200 flex-shrink-0 flex items-center justify-center">
                                  <img 
                                    src={getImageUrl(laundry.logoPath)} 
                                    alt={laundry.laundryName} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                                  />
                                </div>
                                <div>
                                  <span className="font-bold text-slate-800 block text-sm">{laundry.laundryName}</span>
                                  <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3" /> {laundry.city}, {laundry.district}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="text-xs font-mono bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 block w-max">
                                BRN: {laundry.businessRegistrationNumber}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 block mt-1">
                                Tax: {laundry.taxId || "N/A"}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                <span className="font-bold text-slate-700">{averageRating.toFixed(1)}</span>
                                <span className="text-xs text-slate-400">({totalRatings} reviews)</span>
                              </div>
                            </td>
                            <td className="p-4">
                              {laundry.banned ? (
                                <span className="bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <Ban className="w-3 h-3" /> Banned
                                </span>
                              ) : laundry.verified ? (
                                <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Active
                                </span>
                              ) : (
                                <span className="bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Pending Approval
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setViewLaundryReviews(item)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#104a5f] bg-[#104a5f]/5 rounded-lg hover:bg-[#104a5f]/10 transition-colors flex items-center gap-1"
                                >
                                  <Star className="w-3 h-3" />
                                  View Feedback
                                </button>
                                
                                {laundry.banned ? (
                                  <button
                                    onClick={() => handleToggleLaundryBan(laundry.id!, true)}
                                    className="px-3 py-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors border border-emerald-100"
                                  >
                                    Unban Account
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleToggleLaundryBan(laundry.id!, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                                  >
                                    Ban Account
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: DRIVER MODERATION */}
          {activeTab === "drivers" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Driver Moderation</h3>
                  <p className="text-xs text-slate-400">Ban sub-standard service drivers or unban compliant logistics providers.</p>
                </div>

                <div className="relative w-full sm:w-72">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search by driver or city..."
                    value={driverSearch}
                    onChange={(e) => setDriverSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#104a5f] bg-slate-50/50"
                  />
                </div>
              </div>

              {filteredDrivers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500 border border-slate-100 rounded-xl bg-slate-50/20">
                  <AlertTriangle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="font-bold text-sm">No drivers matching search.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                        <th className="p-4">Driver Profile</th>
                        <th className="p-4">Vehicle Details</th>
                        <th className="p-4">Average Rating</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Moderation Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDrivers.map(item => {
                        const { driver, averageRating, totalRatings } = item;
                        return (
                          <tr key={driver.id} className="hover:bg-slate-50/30 transition-all">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-slate-200 flex-shrink-0 flex items-center justify-center">
                                  <img 
                                    src={getImageUrl(driver.profileImagePath)} 
                                    alt={driver.firstName} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png" }}
                                  />
                                </div>
                                <div>
                                  <span className="font-bold text-slate-800 block text-sm">{driver.firstName} {driver.lastName}</span>
                                  <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3" /> {driver.city}, {driver.province}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="text-xs text-slate-600 block font-semibold">
                                {driver.vehicleType} • {driver.vehicleModel}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 block mt-1 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded w-max">
                                Plate: {driver.vehicleNumber}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                <span className="font-bold text-slate-700">{averageRating.toFixed(1)}</span>
                                <span className="text-xs text-slate-400">({totalRatings} reviews)</span>
                              </div>
                            </td>
                            <td className="p-4">
                              {driver.banned ? (
                                <span className="bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <Ban className="w-3 h-3" /> Banned
                                </span>
                              ) : driver.verified ? (
                                <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Active
                                </span>
                              ) : (
                                <span className="bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Pending Approval
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setViewDriverReviews(item)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#104a5f] bg-[#104a5f]/5 rounded-lg hover:bg-[#104a5f]/10 transition-colors flex items-center gap-1"
                                >
                                  <Star className="w-3 h-3" />
                                  View Feedback
                                </button>
                                
                                {driver.banned ? (
                                  <button
                                    onClick={() => handleToggleDriverBan(driver.id!, true)}
                                    className="px-3 py-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors border border-emerald-100"
                                  >
                                    Unban Account
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleToggleDriverBan(driver.id!, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                                  >
                                    Ban Account
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* DETAIL MODAL: LAUNDRY REGISTRATION DOCUMENT REVIEW */}
          {selectedLaundryRequest && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-100">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5.5 h-5.5 text-[#104a5f]" />
                    <h3 className="text-xl font-extrabold text-slate-800">Review Laundry Registration</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedLaundryRequest(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Basic Profile */}
                  <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-white flex-shrink-0 flex items-center justify-center">
                      <img src={getImageUrl(selectedLaundryRequest.logoPath)} alt="Logo" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800">{selectedLaundryRequest.laundryName}</h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#104a5f]" /> {selectedLaundryRequest.address}, {selectedLaundryRequest.city}, {selectedLaundryRequest.province}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Business Info */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Business Identifiers</h4>
                      
                      <div className="space-y-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Business Registration Number</span>
                          <span className="font-bold text-slate-700 font-mono">{selectedLaundryRequest.businessRegistrationNumber}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Tax ID / VAT</span>
                          <span className="font-bold text-slate-700 font-mono">{selectedLaundryRequest.taxId || "N/A"}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Opening Hours</span>
                          <span className="font-bold text-slate-700">{selectedLaundryRequest.openingHours} - {selectedLaundryRequest.closingHours}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Contact Number</span>
                          <span className="font-bold text-slate-700">{selectedLaundryRequest.contactNumber}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Alternate Phone</span>
                          <span className="font-bold text-slate-700">{selectedLaundryRequest.alternateContactNumber || "N/A"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Ownership info */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Ownership Information</h4>
                      
                      <div className="space-y-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Owner Name</span>
                          <span className="font-bold text-slate-700">{selectedLaundryRequest.ownerFirstName} {selectedLaundryRequest.ownerLastName}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Registered Email</span>
                          <span className="font-bold text-slate-700">{selectedLaundryRequest.ownerEmail}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Website</span>
                          <span className="font-bold text-[#104a5f] hover:underline flex items-center gap-1 text-[11px]">
                            {selectedLaundryRequest.website ? (
                              <a href={selectedLaundryRequest.website} target="_blank" rel="noopener noreferrer">
                                {selectedLaundryRequest.website} <ExternalLink className="w-2.5 h-2.5 inline" />
                              </a>
                            ) : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Services Offered */}
                  <div>
                    <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1 mb-2">Services & Description</h4>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {selectedLaundryRequest.description || "No description provided."}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {selectedLaundryRequest.servicesOffered?.split(",").map((s, idx) => (
                        <span key={idx} className="bg-[#104a5f]/5 text-[#104a5f] text-[10px] font-semibold px-2 py-0.5 rounded-md border border-[#104a5f]/10">
                          {s.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Uploaded media previews */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Shop and Facility Images</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {/* Shop Main Image */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Shop Image (Required)</span>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                          <img src={getImageUrl(selectedLaundryRequest.shopImagePath)} alt="Shop" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                        </div>
                      </div>

                      {/* Logo */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Brand Logo</span>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center p-2 bg-white">
                          <img src={getImageUrl(selectedLaundryRequest.logoPath)} alt="Logo" className="max-h-full max-w-full object-contain" />
                        </div>
                      </div>

                      {/* Additional image 1 */}
                      {selectedLaundryRequest.additionalImagePaths && selectedLaundryRequest.additionalImagePaths[0] && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Additional Image 1</span>
                          <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                            <img src={getImageUrl(selectedLaundryRequest.additionalImagePaths[0])} alt="Additional 1" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-end gap-3 rounded-b-3xl">
                  <button
                    onClick={() => handleRejectLaundry(selectedLaundryRequest.id!)}
                    className="px-6 py-2.5 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors text-sm border border-red-200"
                  >
                    Reject Application (Delete)
                  </button>
                  <button
                    onClick={() => handleApproveLaundry(selectedLaundryRequest.id!)}
                    className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-sm shadow-sm"
                  >
                    Approve & Verify Laundry
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DETAIL MODAL: DRIVER REGISTRATION DOCUMENT REVIEW */}
          {selectedDriverRequest && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-100">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5.5 h-5.5 text-[#104a5f]" />
                    <h3 className="text-xl font-extrabold text-slate-800">Review Driver Registration</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedDriverRequest(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Basic Profile */}
                  <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="w-16 h-16 rounded-full border border-slate-200 overflow-hidden bg-white flex-shrink-0 flex items-center justify-center">
                      <img src={getImageUrl(selectedDriverRequest.profileImagePath)} alt="Driver Selfie" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800">{selectedDriverRequest.firstName} {selectedDriverRequest.lastName}</h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#104a5f]" /> {selectedDriverRequest.address}, {selectedDriverRequest.city}, {selectedDriverRequest.province}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Driver Credentials */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Driver Credentials</h4>
                      
                      <div className="space-y-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">License Number</span>
                          <span className="font-bold text-slate-700 font-mono">{selectedDriverRequest.licenseNumber}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">License Expiry</span>
                          <span className="font-bold text-slate-700 font-mono">{selectedDriverRequest.licenseExpiryDate}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Mobile Phone</span>
                          <span className="font-bold text-slate-700">{selectedDriverRequest.phoneNumber}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Email Address</span>
                          <span className="font-bold text-slate-700">{selectedDriverRequest.email}</span>
                        </div>
                      </div>
                    </div>

                    {/* Vehicle Details */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Vehicle Specifications</h4>
                      
                      <div className="space-y-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Vehicle Type</span>
                          <span className="font-bold text-slate-700 uppercase">{selectedDriverRequest.vehicleType}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Vehicle Model</span>
                          <span className="font-bold text-slate-700">{selectedDriverRequest.vehicleModel}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Number Plate / Reg No</span>
                          <span className="font-bold text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">{selectedDriverRequest.vehicleNumber}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Insurance Number</span>
                          <span className="font-bold text-slate-700 font-mono">{selectedDriverRequest.vehicleInsuranceNumber || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Document Photos */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-700 text-sm border-b border-slate-100 pb-1">Verification Document Images</h4>
                    <div className="grid grid-cols-2 gap-6">
                      {/* Driver Profile Image / Selfie */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Driver Selfie (Profile)</span>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-55 shadow-sm">
                          <img src={getImageUrl(selectedDriverRequest.profileImagePath)} alt="Selfie" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                        </div>
                      </div>

                      {/* Vehicle Registration Image / Plate */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Vehicle Plate Image</span>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-55 shadow-sm">
                          <img src={getImageUrl(selectedDriverRequest.vehicleImagePath)} alt="Vehicle Plate" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-end gap-3 rounded-b-3xl">
                  <button
                    onClick={() => handleRejectDriver(selectedDriverRequest.id!)}
                    className="px-6 py-2.5 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors text-sm border border-red-200"
                  >
                    Reject Application (Delete)
                  </button>
                  <button
                    onClick={() => handleApproveDriver(selectedDriverRequest.id!)}
                    className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-sm shadow-sm"
                  >
                    Approve & Verify Driver
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DETAIL MODAL: VIEW LAUNDRY REVIEWS / FEEDBACK & BAD REVIEWS WARN */}
          {viewLaundryReviews && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-800">Feedback & Reviews</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{viewLaundryReviews.laundry.laundryName} • {viewLaundryReviews.averageRating.toFixed(1)} average rating</p>
                  </div>
                  <button 
                    onClick={() => setViewLaundryReviews(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Highlights of bad reviews */}
                  {viewLaundryReviews.reviews.filter(r => r.rating <= 2.5).length > 0 && (
                    <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
                      <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-red-700 text-sm">Actionable Customer Complaints Flagged!</h4>
                        <p className="text-xs text-red-600 mt-1">
                          This business has {viewLaundryReviews.reviews.filter(r => r.rating <= 2.5).length} low star review(s). Please review customer feedback below carefully for quality control decisions.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Review list */}
                  <div className="space-y-4">
                    {viewLaundryReviews.reviews.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No customer ratings or reviews yet.
                      </div>
                    ) : (
                      viewLaundryReviews.reviews.map(review => {
                        const isBadReview = review.rating <= 2.5;
                        return (
                          <div 
                            key={review.id} 
                            className={`p-4 rounded-2xl border transition-all ${
                              isBadReview 
                                ? "bg-red-50/15 border-red-200/60 shadow-sm" 
                                : "bg-slate-50/40 border-slate-100 hover:border-slate-200"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-700 text-xs">{review.customerName}</span>
                                {isBadReview && (
                                  <span className="bg-red-100 text-red-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                    Flagged
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>

                            <div className="flex items-center gap-1 mb-2">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star 
                                  key={idx} 
                                  className={`w-3.5 h-3.5 ${
                                    idx < review.rating 
                                      ? "text-amber-500 fill-amber-500" 
                                      : "text-slate-200"
                                  }`} 
                                />
                              ))}
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed font-medium">
                              {review.review || <span className="text-slate-300 italic">No written feedback.</span>}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-3xl">
                  {viewLaundryReviews.laundry.banned ? (
                    <button
                      onClick={() => handleToggleLaundryBan(viewLaundryReviews.laundry.id!, true)}
                      className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-xs"
                    >
                      Lift Ban & Reactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleLaundryBan(viewLaundryReviews.laundry.id!, false)}
                      className="px-5 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors text-xs"
                    >
                      Ban Laundry
                    </button>
                  )}
                  <button 
                    onClick={() => setViewLaundryReviews(null)}
                    className="px-5 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors text-xs"
                  >
                    Close Feedback Panel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DETAIL MODAL: VIEW DRIVER REVIEWS / FEEDBACK & BAD REVIEWS WARN */}
          {viewDriverReviews && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-800">Feedback & Reviews</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{viewDriverReviews.driver.firstName} {viewDriverReviews.driver.lastName} • {viewDriverReviews.averageRating.toFixed(1)} average rating</p>
                  </div>
                  <button 
                    onClick={() => setViewDriverReviews(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Highlights of bad reviews */}
                  {viewDriverReviews.reviews.filter(r => r.rating <= 2.5).length > 0 && (
                    <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
                      <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-red-700 text-sm">Actionable Driver Complaints Flagged!</h4>
                        <p className="text-xs text-red-600 mt-1">
                          This logistics driver has received {viewDriverReviews.reviews.filter(r => r.rating <= 2.5).length} low star review(s). Review customer feedback below carefully for quality control decisions.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Review list */}
                  <div className="space-y-4">
                    {viewDriverReviews.reviews.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No customer ratings or reviews yet.
                      </div>
                    ) : (
                      viewDriverReviews.reviews.map(review => {
                        const isBadReview = review.rating <= 2.5;
                        return (
                          <div 
                            key={review.id} 
                            className={`p-4 rounded-2xl border transition-all ${
                              isBadReview 
                                ? "bg-red-50/15 border-red-200/60 shadow-sm" 
                                : "bg-slate-50/40 border-slate-100 hover:border-slate-200"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-700 text-xs">{review.customerName}</span>
                                {isBadReview && (
                                  <span className="bg-red-100 text-red-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                    Flagged
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>

                            <div className="flex items-center gap-1 mb-2">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star 
                                  key={idx} 
                                  className={`w-3.5 h-3.5 ${
                                    idx < review.rating 
                                      ? "text-amber-500 fill-amber-500" 
                                      : "text-slate-200"
                                  }`} 
                                />
                              ))}
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed font-medium">
                              {review.review || <span className="text-slate-300 italic">No written feedback.</span>}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-3xl">
                  {viewDriverReviews.driver.banned ? (
                    <button
                      onClick={() => handleToggleDriverBan(viewDriverReviews.driver.id!, true)}
                      className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-xs"
                    >
                      Lift Ban & Reactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleDriverBan(viewDriverReviews.driver.id!, false)}
                      className="px-5 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors text-xs"
                    >
                      Ban Driver
                    </button>
                  )}
                  <button 
                    onClick={() => setViewDriverReviews(null)}
                    className="px-5 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors text-xs"
                  >
                    Close Feedback Panel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
