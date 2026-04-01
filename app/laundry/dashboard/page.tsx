"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/contexts/AuthContext";
import Navbar from "../../components/navbar";
import { User, Mail, Building2, Phone, MapPin, Calendar } from "lucide-react";

type UserProfile = {
  userId: string;
  name: string;
  email: string;
  contactNumber?: string;
  address?: string;
  role: string;
  createdAt?: number;
};

const LaundryDashboard = () => {
  const authContext = useContext(AuthContext);
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authContext?.user || authContext.user.role !== "LAUNDRY") {
      router.replace("/login");
    }
  }, [authContext, router]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!authContext?.user?.userId) return;

      try {
        const token = localStorage.getItem("laundrifyToken");
        
        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(`http://localhost:8080/api/user/${authContext.user.userId}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user profile");
        }

        const data = await response.json();
        setUserProfile(data);
      } catch (err) {
        console.error("Error fetching user profile:", err);
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [authContext?.user?.userId]);

  if (!authContext?.user) {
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
            <p className="text-[#0F2D20]/60">Loading profile...</p>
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
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-[#0F2D20] mb-2 font-[Changa_One]">Laundry Dashboard</h1>
                <p className="text-[#0F2D20]/70 text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Welcome back, {authContext.user.name}!
                </p>
              </div>
              <div className="bg-[#0F2D20] text-white px-6 py-3 rounded-lg shadow-md">
                <span className="font-semibold">Laundry Owner</span>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
              <div className="bg-[#B1CBC9] p-3 rounded-full">
                <User className="w-6 h-6 text-[#0F2D20]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Profile Information</h2>
            </div>

            {/* Profile Avatar */}
            <div className="flex items-center mb-8">
              <div className="w-20 h-20 rounded-full bg-[#0F2D20] text-white flex items-center justify-center text-2xl font-bold mr-6 border-4 border-[#0F2D20]/20">
                {userProfile?.name?.charAt(0).toUpperCase() || authContext.user.name?.charAt(0).toUpperCase() || "L"}
              </div>
              <div>
                <p className="font-semibold text-xl text-[#0F2D20]">{userProfile?.name || authContext.user.name}</p>
                <p className="text-[#0F2D20]/60">{userProfile?.role || authContext.user.role}</p>
                {userProfile?.createdAt && (
                  <p className="text-sm text-[#0F2D20]/50 mt-1">
                    Member since {new Date(userProfile.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                  <User className="w-4 h-4" />
                  Full Name
                </label>
                <p className="text-lg text-[#0F2D20] font-semibold">{userProfile?.name || authContext.user.name}</p>
              </div>

              <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4" />
                  Email Address
                </label>
                <p className="text-lg text-[#0F2D20] font-semibold">{userProfile?.email || authContext.user.email}</p>
              </div>

              {userProfile?.contactNumber && (
                <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                  <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4" />
                    Contact Number
                  </label>
                  <p className="text-lg text-[#0F2D20] font-semibold">{userProfile.contactNumber}</p>
                </div>
              )}

              {userProfile?.address && (
                <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                  <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" />
                    Address
                  </label>
                  <p className="text-lg text-[#0F2D20] font-semibold">{userProfile.address}</p>
                </div>
              )}

              <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                  <Building2 className="w-4 h-4" />
                  Account Type
                </label>
                <p className="text-lg text-[#0F2D20] font-semibold capitalize">{userProfile?.role || authContext.user.role}</p>
              </div>

              {userProfile?.createdAt && (
                <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                  <label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4" />
                    Registration Date
                  </label>
                  <p className="text-lg text-[#0F2D20] font-semibold">
                    {new Date(userProfile.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
              <div className="bg-[#B1CBC9] p-3 rounded-full">
                <Building2 className="w-6 h-6 text-[#0F2D20]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Account Details</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                <label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">User ID</label>
                <p className="text-lg text-[#0F2D20] font-mono font-semibold">{userProfile?.userId || authContext.user.userId}</p>
              </div>
              {userProfile?.createdAt && (
                <div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
                  <label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">Account Created</label>
                  <p className="text-lg text-[#0F2D20] font-semibold">
                    {new Date(userProfile.createdAt).toLocaleString('en-US')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LaundryDashboard;
