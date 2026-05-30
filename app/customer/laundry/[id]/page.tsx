"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/app/components/navbar";
import { useOrderApi, useProfileApi, useRequireAuth } from "@/lib/hooks";
import { LaundryProfile, Order } from "@/lib/types";
import { MapPin, Clock, Star, Phone, ArrowLeft, Store, ShieldCheck, Mail, Sparkles, HelpCircle, Package, ClipboardCheck, MessageSquare, Check, Building2 } from "lucide-react";
import { toast } from "react-toastify";

export default function LaundryDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const laundryId = params.id as string;

  const { user, isHydrated, isAuthorized } = useRequireAuth(["CUSTOMER"]);
  const { getLaundryProfile, getUserProfile } = useProfileApi();
  const { createOrder, getLaundryOrders } = useOrderApi();

  const [laundry, setLaundry] = useState<LaundryProfile | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Place order state
  const [placing, setPlacing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderForm, setOrderForm] = useState({
    serviceType: "",
    pickupAddress: "",
    pickupCity: "",
    pickupDistrict: "",
    notes: "",
  });

  const getLogoUrl = (logoPath?: string) => {
    if (!logoPath) return null;
    const normalized = logoPath.replace(/\\/g, "/");
    const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";
    return `${base}/${normalized}`;
  };

  useEffect(() => {
    if (!laundryId) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const lData = await getLaundryProfile(laundryId);
        setLaundry(lData);

        // Fetch laundry orders for reviews
        try {
          const oData = await getLaundryOrders(laundryId);
          setOrders(oData || []);
        } catch (orderErr) {
          console.error("Failed to load laundry orders:", orderErr);
        }

        // Pre-fill default service
        const services = lData.servicesOffered?.split(",").map((s) => s.trim()).filter(Boolean) || [];
        setOrderForm((prev) => ({
          ...prev,
          serviceType: services[0] || "Washing",
        }));

        if (user?.userId) {
          const uProfile = await getUserProfile(user.userId);
          setProfile(uProfile);
          setOrderForm((prev) => ({
            ...prev,
            pickupAddress: uProfile.address || "",
            pickupCity: uProfile.city || "",
            pickupDistrict: uProfile.district || "",
          }));
        }
      } catch (e) {
        console.error(e);
        toast.error("Failed to load laundry details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [laundryId, user?.userId]);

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
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-[#e8f4f8] pt-20">
          <div className="text-center space-y-3">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#104a5f] mx-auto" />
            <p className="text-sm font-medium text-gray-500">Loading laundry profile...</p>
          </div>
        </div>
      </>
    );
  }

  if (!laundry) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-[#e8f4f8] pt-20 px-6">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-4 border border-gray-100">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <Store className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Laundry Not Found</h2>
            <p className="text-sm text-gray-500">The laundry profile you are trying to view does not exist or has been removed.</p>
            <button
              onClick={() => router.push("/customer/dashboard")}
              className="px-6 py-2.5 bg-[#104a5f] text-white rounded-xl text-sm font-medium hover:bg-[#0d3d4f] transition w-full"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  const rating = laundry.averageRating ?? laundry.rating ?? 0;
  const services = laundry.servicesOffered?.split(",").map((s) => s.trim()).filter(Boolean) || [];

  const handlePlaceOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacing(true);

    try {
      const laundryIdParam = laundry.laundryId || laundry.id;
      if (!laundryIdParam) {
        throw new Error("Selected laundry has no valid ID");
      }

      const req = {
        userId: user.userId,
        laundryId: laundryIdParam,
        pickupAddress: orderForm.pickupAddress,
        pickupCity: orderForm.pickupCity,
        pickupDistrict: orderForm.pickupDistrict,
        pickupDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        serviceType: orderForm.serviceType,
        paymentMethod: "CASH" as const,
        items: [{ service: orderForm.serviceType || "Washing", quantity: 1, notes: orderForm.notes }],
      };

      await createOrder(req);
      toast.success("Order placed successfully!");
      setShowOrderModal(false);
      router.push("/customer/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order.");
    } finally {
      setPlacing(false);
    }
  };

  const logoUrl = getLogoUrl(laundry.logoPath || laundry.logo);
  const shopImageUrl = getLogoUrl(laundry.shopImagePath);
  const additionalImageUrls = (laundry.additionalImagePaths || [])
    .map((path) => getLogoUrl(path))
    .filter(Boolean) as string[];
  const galleryImages = [shopImageUrl, ...additionalImageUrls].filter(Boolean) as string[];

  const ratedOrders = orders.filter((o) => o.laundryRating && o.laundryRating > 0);
  const totalReviewsCount = ratedOrders.length;

  const starDistribution = [5, 4, 3, 2, 1].map((starVal) => {
    const count = ratedOrders.filter((o) => Math.round(o.laundryRating || 0) === starVal).length;
    const percentage = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
    return { starVal, count, percentage };
  });

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getAvatarGradient = (name?: string) => {
    const gradients = [
      "from-[#104a5f] to-[#1a6b8a]",
      "from-emerald-600 to-teal-500",
      "from-[#0d3848] to-[#145d77]",
      "from-cyan-600 to-emerald-600",
    ];
    if (!name) return gradients[0];
    const code = name.charCodeAt(0) % gradients.length;
    return gradients[code];
  };

  const renderStars = (score: number) => {
    const stars = [];
    const rounded = Math.round(score);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= rounded ? "fill-amber-400 text-amber-400 animate-pulse-subtle" : "text-gray-200"
          }`}
        />
      );
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-[#f1f6f8] to-[#e4eff2] pt-24 px-4 md:px-8 pb-16">
        <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-bold text-[#104a5f] hover:text-[#0d3d4f] transition-all bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-md border border-[#104a5f]/5 self-start cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Discover
          </button>

          {/* Banner & Title Section */}
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row relative">
            <div className="absolute right-0 top-0 w-96 h-96 bg-[#104a5f]/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />

            {/* Left/Top: Logo or Graphic Block */}
            <div className="md:w-80 bg-gradient-to-tr from-[#104a5f] to-[#1a6b8a] p-8 flex flex-col justify-between text-white relative min-h-[250px] flex-shrink-0 overflow-hidden md:rounded-l-3xl">
              {/* Logo fully covering the container */}
              {logoUrl ? (
                <>
                  <img
                    src={logoUrl}
                    alt={`${laundry.laundryName} Logo`}
                    className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 z-10" />
                </>
              ) : null}

              {/* Verified badge & name positioned on top of the cover-logo */}
              <div className="relative z-20 flex flex-col justify-between h-full flex-1">
                <div className="absolute right-0 top-0 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/15">
                  <Store className="w-7 h-7 text-white" />
                </div>

                <div className="space-y-2 mt-auto">
                  <div className="flex items-center gap-1 bg-emerald-500/20 backdrop-blur-sm text-emerald-300 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wide w-fit uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Shop
                  </div>
                  <h1 className="text-2xl font-black leading-tight tracking-tight drop-shadow-sm">{laundry.laundryName}</h1>
                </div>
              </div>
            </div>

            {/* Right/Bottom: Primary Details */}
            <div className="flex-1 p-6 md:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-600 font-extrabold bg-amber-50 border border-amber-100/70 px-3 py-1.5 rounded-xl shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{rating > 0 ? rating.toFixed(1) : "New"}</span>
                    {laundry.totalRatings || totalReviewsCount ? (
                      <span className="text-[10px] text-gray-400 font-medium ml-0.5">
                        ({laundry.totalRatings || totalReviewsCount} ratings)
                      </span>
                    ) : null}
                  </div>

                  {laundry.openingHours && laundry.closingHours && (
                    <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl font-bold text-gray-600">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{laundry.openingHours} - {laundry.closingHours}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-0.5" />
                    Open Now
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Address & Location</h3>
                  <div className="flex items-start gap-2.5 text-gray-700">
                    <div className="w-9 h-9 rounded-xl bg-[#104a5f]/5 border border-[#104a5f]/5 flex items-center justify-center flex-shrink-0 text-[#104a5f] mt-0.5">
                      <MapPin className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-base font-extrabold text-gray-700 leading-snug mt-1">
                      {[laundry.address, laundry.city, laundry.district, laundry.province].filter(Boolean).join(", ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                <button
                  onClick={() => setShowOrderModal(true)}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] text-white rounded-2xl text-sm font-extrabold shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-95 transition-all duration-200 text-center cursor-pointer"
                >
                  Request Laundry Service
                </button>
                {(laundry.contactNumber || laundry.phoneNumber) && (
                  <a
                    href={`tel:${laundry.contactNumber || laundry.phoneNumber}`}
                    className="py-3.5 px-6 bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <Phone className="w-4 h-4 text-gray-500" /> Call Shop
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Details Body Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Content Area (Columns 1 & 2) */}
            <div className="lg:col-span-2 space-y-8">
              {/* About Section */}
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-4 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-gradient-to-br from-[#104a5f]/5 to-transparent rounded-full filter blur-xl pointer-events-none" />
                <h3 className="text-lg font-black text-[#104a5f] tracking-tight">About this Laundry</h3>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line font-medium">
                  {laundry.description || "No description provided by the laundry shop. They are committed to providing top-tier professional cleaning services with quick turnaround times and clean results."}
                </p>
              </div>

              {/* Services Offered Section */}
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-4">
                <h3 className="text-lg font-black text-[#104a5f] tracking-tight">Offered Services</h3>
                {services.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {services.map((service) => (
                      <div
                        key={service}
                        className="flex items-center gap-3.5 p-3.5 bg-gradient-to-br from-[#104a5f]/5 to-[#1a6b8a]/5 border border-[#104a5f]/10 rounded-2xl hover:border-[#104a5f]/30 hover:scale-[1.01] transition-all duration-200"
                      >
                        <div className="w-9 h-9 bg-white text-[#104a5f] rounded-xl flex items-center justify-center shadow-sm border border-[#104a5f]/5">
                          <Sparkles className="w-4 h-4 text-[#104a5f]" />
                        </div>
                        <span className="font-extrabold text-gray-700 text-xs tracking-tight">{service}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">No services listed yet.</p>
                )}
              </div>

              {/* Shop Photos & Gallery */}
              {galleryImages.length > 0 && (
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-4">
                  <h3 className="text-lg font-black text-[#104a5f] tracking-tight">Shop Photos & Gallery</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {galleryImages.map((imgUrl, index) => (
                      <div
                        key={imgUrl}
                        className="group relative h-40 rounded-2xl overflow-hidden shadow-md border border-gray-100/50 hover:shadow-xl transition-all duration-300 animate-fadeIn"
                      >
                        <img
                          src={imgUrl}
                          alt={`${laundry.laundryName} Photo ${index + 1}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-all duration-300" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ratings & Reviews Section */}
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                  <h3 className="text-lg font-black text-[#104a5f] tracking-tight">Customer Reviews</h3>
                  <div className="text-xs font-bold text-gray-500 flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-xl">
                    <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                    <span>{totalReviewsCount} {totalReviewsCount === 1 ? "Review" : "Reviews"}</span>
                  </div>
                </div>

                {/* Rating summary dashboard block */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-[#104a5f]/5 p-6 rounded-3xl border border-[#104a5f]/5">
                  {/* Big Number Score */}
                  <div className="md:col-span-4 text-center md:border-r border-gray-200/50 md:pr-6 space-y-1.5">
                    <div className="text-5xl font-black text-[#104a5f] leading-none tracking-tight">
                      {rating > 0 ? rating.toFixed(1) : "0.0"}
                    </div>
                    <div className="flex justify-center">
                      {renderStars(rating)}
                    </div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      Shop Average Score
                    </div>
                  </div>

                  {/* Distribution Progress Bars */}
                  <div className="md:col-span-8 space-y-2">
                    {starDistribution.map(({ starVal, count, percentage }) => (
                      <div key={starVal} className="flex items-center gap-3 text-xs font-bold text-gray-600">
                        <span className="w-3 text-right">{starVal}★</span>
                        <div className="flex-1 h-2 bg-gray-200/60 rounded-full overflow-hidden shadow-inner">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="w-8 text-left text-[10px] text-gray-400">
                          {count} ({Math.round(percentage)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Individual reviews feed */}
                {totalReviewsCount > 0 ? (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {ratedOrders.map((o) => {
                      const reviewerName = o.customerName || "Anonymous Customer";
                      const dateStr = o.createdAt
                        ? new Date(o.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "Recently";

                      return (
                        <div
                          key={o.orderId}
                          className="bg-white/80 border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-gray-200 transition-all duration-200 space-y-3.5 relative overflow-hidden"
                        >
                          <div className="flex items-start justify-between gap-4">
                            {/* User Initials Avatar & Name */}
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-full bg-gradient-to-tr ${getAvatarGradient(
                                  reviewerName
                                )} flex items-center justify-center text-white text-xs font-black shadow-sm`}
                              >
                                {getInitials(reviewerName)}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-extrabold text-[#104a5f] text-xs">
                                    {reviewerName}
                                  </h4>
                                  <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100/60 px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                                    <Check className="w-2.5 h-2.5 stroke-[3]" /> Verified Purchase
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  {renderStars(o.laundryRating || 0)}
                                </div>
                              </div>
                            </div>

                            {/* Date */}
                            <div className="text-[10px] text-gray-400 font-semibold">{dateStr}</div>
                          </div>

                          {/* Review comment body */}
                          <div className="pl-1 text-xs text-gray-600 leading-relaxed font-semibold italic bg-gray-50/50 p-3 rounded-xl border border-gray-50">
                            "{o.laundryReview || `Rated this shop ${o.laundryRating} stars without comment.`}"
                          </div>

                          {/* Review Image */}
                          {o.reviewImagePath && (
                            <div className="mt-3 relative w-32 h-20 rounded-xl overflow-hidden shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300 animate-fadeIn">
                              <img
                                src={getLogoUrl(o.reviewImagePath) || ""}
                                alt="Review Photo"
                                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = "none";
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-10 px-6 border-2 border-dashed border-gray-100 rounded-3xl bg-gray-50/50 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 shadow-sm text-gray-400 flex items-center justify-center mx-auto">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-[#104a5f] text-sm">No reviews yet</h4>
                      <p className="text-xs text-gray-400 max-w-sm mx-auto font-semibold">
                        This laundry shop hasn't received customer reviews yet. Be the first to place an order and share your feedback!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Quick Sidebar (Column 3) */}
            <div className="space-y-6">
              {/* Actions & Hours card */}
              <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 space-y-5 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-[#104a5f]/5 to-transparent rounded-full filter blur-lg pointer-events-none" />
                <h3 className="text-base font-black text-[#104a5f] border-b border-gray-50 pb-3">Business Details</h3>

                <div className="space-y-4.5 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0 border border-emerald-100/50 shadow-sm">
                      <ShieldCheck className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Business Status</p>
                      <p className="font-extrabold text-emerald-600">Verified Partner</p>
                    </div>
                  </div>

                  {laundry.openingHours && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#104a5f]/5 text-[#104a5f] flex items-center justify-center flex-shrink-0 border border-[#104a5f]/5 shadow-sm">
                        <Clock className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Working Hours</p>
                        <p className="font-extrabold text-gray-800">{laundry.openingHours} - {laundry.closingHours}</p>
                      </div>
                    </div>
                  )}

                  {(laundry.contactNumber || laundry.phoneNumber) && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#104a5f]/5 text-[#104a5f] flex items-center justify-center flex-shrink-0 border border-[#104a5f]/5 shadow-sm">
                        <Phone className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Contact Number</p>
                        <p className="font-extrabold text-[#104a5f] hover:underline">
                          <a href={`tel:${laundry.contactNumber || laundry.phoneNumber}`}>
                            {laundry.contactNumber || laundry.phoneNumber}
                          </a>
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#104a5f]/5 text-[#104a5f] flex items-center justify-center flex-shrink-0 border border-[#104a5f]/5 shadow-sm">
                      <MapPin className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">City & District</p>
                      <p className="font-extrabold text-gray-800">{laundry.city}, {laundry.district}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Place Order Modal (Reused) */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={() => setShowOrderModal(false)}>
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-gray-100 animate-scaleUp" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-[#104a5f]/5 to-[#1a6b8a]/5">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-black text-[#104a5f] tracking-tight">Request Service</h4>
                  <p className="text-xs text-gray-400 font-bold mt-0.5">at {laundry.laundryName}</p>
                </div>
                <button onClick={() => setShowOrderModal(false)} className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-full transition text-gray-500 font-bold cursor-pointer">✕</button>
              </div>
            </div>

            <form onSubmit={handlePlaceOrderSubmit} className="p-6 space-y-4">
              {/* Service Type */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Service Type</label>
                <select
                  value={orderForm.serviceType}
                  onChange={(e) => setOrderForm({ ...orderForm, serviceType: e.target.value })}
                  className="w-full px-3.5 py-3 border border-gray-200 rounded-2xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition bg-white font-extrabold text-gray-700"
                >
                  {services.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Pickup Address */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Pickup Address *</label>
                <input
                  required
                  value={orderForm.pickupAddress}
                  onChange={(e) => setOrderForm({ ...orderForm, pickupAddress: e.target.value })}
                  placeholder="Enter your pickup address"
                  className="w-full px-3.5 py-3 border border-gray-200 rounded-2xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition font-semibold text-gray-700"
                />
              </div>

              {/* City & District */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">City *</label>
                  <input
                    required
                    value={orderForm.pickupCity}
                    onChange={(e) => setOrderForm({ ...orderForm, pickupCity: e.target.value })}
                    placeholder="City"
                    className="w-full px-3.5 py-3 border border-gray-200 rounded-2xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition font-semibold text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">District</label>
                  <input
                    value={orderForm.pickupDistrict}
                    onChange={(e) => setOrderForm({ ...orderForm, pickupDistrict: e.target.value })}
                    placeholder="District"
                    className="w-full px-3.5 py-3 border border-gray-200 rounded-2xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition font-semibold text-gray-700"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Notes (optional)</label>
                <textarea
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                  placeholder="Any special instructions..."
                  rows={2}
                  className="w-full px-3.5 py-3 border border-gray-200 rounded-2xl text-xs focus:ring-2 focus:ring-[#104a5f]/20 focus:border-[#104a5f] outline-none transition resize-none font-semibold text-gray-700"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-5 py-3 border border-gray-200 rounded-2xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={placing}
                  className="px-5 py-3 bg-gradient-to-r from-[#104a5f] to-[#1a6b8a] text-white rounded-2xl text-xs font-extrabold hover:shadow-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {placing ? "Placing..." : "Place Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
