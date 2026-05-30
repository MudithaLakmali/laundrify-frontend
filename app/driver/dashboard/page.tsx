"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/contexts/AuthContext";
import Navbar from "../../components/navbar";
import { User, Truck, CreditCard, MapPin, Phone, Mail, Calendar, CheckCircle, Clock } from "lucide-react";

type DriverDetails = {
	id: string;
	userId: string;
	licenseNumber: string;
	vehicleType: string;
	vehicleModel: string;
	vehicleNumber: string;
	phoneNumber: string;
	address: string;
	licenseImagePath: string | null;
	vehicleImagePath: string | null;
	profileImagePath: string | null;
	verified: boolean;
	createdAt: number;
};

const API_BASE = "http://localhost:8080";

// Helper function to convert file path to URL
const getImageUrl = (path: string | null): string | null => {
	if (!path) return null;
	// Replace backslashes with forward slashes and prepend API base
	const normalizedPath = path.replace(/\\/g, '/');
	return `${API_BASE}/${normalizedPath}`;
};

const DriverDashboard = () => {
	const authContext = useContext(AuthContext);
	const router = useRouter();
	const [driverDetails, setDriverDetails] = useState<DriverDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!authContext?.user || authContext.user.role !== "DRIVER") {
			router.replace("/login");
		}
	}, [authContext, router]);

	useEffect(() => {
		const fetchDriverDetails = async () => {
			if (!authContext?.user?.userId) return;

			try {
				const token = localStorage.getItem("laundrifyToken");
				
				if (!token) {
					throw new Error("Authentication token not found. Please login again.");
				}

				const url = `http://localhost:8080/api/drivers/${authContext.user.userId}`;
				const requestHeaders = {
					"Authorization": `Bearer ${token}`,
					"Content-Type": "application/json",
				};

				console.log("========== DRIVER DETAILS REQUEST ==========");
				console.log("URL:", url);
				console.log("Method: GET");
				console.log("Headers:", requestHeaders);
				console.log("User ID:", authContext.user.userId);
				console.log("Token (first 20 chars):", token.substring(0, 20) + "...");
				console.log("=========================================");

				const response = await fetch(url, {
					method: "GET",
					headers: requestHeaders,
				});

				console.log("========== DRIVER DETAILS RESPONSE ==========");
				console.log("Status:", response.status, response.statusText);
				console.log("OK:", response.ok);
				console.log("Headers:", Object.fromEntries(response.headers.entries()));
				console.log("==========================================");

				if (response.status === 403) {
					const errorText = await response.text();
					console.log("403 Error Response Body:", errorText);
					throw new Error("Access forbidden. Please check your permissions or login again.");
				}

				if (response.status === 401) {
					const errorText = await response.text();
					console.log("401 Error Response Body:", errorText);
					throw new Error("Unauthorized. Your session may have expired. Please login again.");
				}

				if (!response.ok) {
					const errorText = await response.text();
					console.log("Error Response Body:", errorText);
					throw new Error(`Failed to fetch driver details: ${errorText || response.statusText}`);
				}

				const data = await response.json();
				console.log("========== DRIVER DETAILS DATA ==========");
				console.log("Response Data:", data);
				console.log("======================================");
				
				setDriverDetails(data);
			} catch (err) {
				console.error("========== ERROR ==========");
				console.error("Error fetching driver details:", err);
				console.error("===========================");
				setError(err instanceof Error ? err.message : "Failed to load driver details");
			} finally {
				setLoading(false);
			}
		};

		fetchDriverDetails();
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
						<p className="text-[#0F2D20]/60">Loading driver details...</p>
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
								<h1 className="text-4xl font-bold text-[#0F2D20] mb-2 font-[Changa_One]">Driver Dashboard</h1>
								<p className="text-[#0F2D20]/70 text-lg flex items-center gap-2">
									<User className="w-5 h-5" />
									Welcome back, {authContext.user.name}!
								</p>
							</div>
							{driverDetails && (
								<div className="flex items-center gap-3 bg-[#0F2D20] text-white px-6 py-3 rounded-lg shadow-md">
									{driverDetails.verified ? (
										<>
											<CheckCircle className="w-6 h-6 text-green-400" />
											<span className="font-semibold">Verified Driver</span>
										</>
									) : (
										<>
											<Clock className="w-6 h-6 text-yellow-400" />
											<span className="font-semibold">Pending Verification</span>
										</>
									)}
								</div>
							)}
						</div>
					</div>

					{driverDetails ? (
						<>
							{/* Personal Information */}
							<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
								<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
									<div className="bg-[#B1CBC9] p-3 rounded-full">
										<User className="w-6 h-6 text-[#0F2D20]" />
									</div>
									<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Personal Information</h2>
								</div>
								<div className="grid md:grid-cols-2 gap-6">
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
											<User className="w-4 h-4" />
											Full Name
										</label>
										<p className="text-lg text-[#0F2D20] font-semibold">{authContext.user.name}</p>
									</div>
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
											<Mail className="w-4 h-4" />
											Email
										</label>
										<p className="text-lg text-[#0F2D20] font-semibold">{authContext.user.email}</p>
									</div>
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
											<Phone className="w-4 h-4" />
											Phone Number
										</label>
										<p className="text-lg text-[#0F2D20] font-semibold">{driverDetails.phoneNumber}</p>
									</div>
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
											<Calendar className="w-4 h-4" />
											Registration Date
										</label>
										<p className="text-lg text-[#0F2D20] font-semibold">
											{new Date(driverDetails.createdAt).toLocaleDateString('en-US', {
												year: 'numeric',
												month: 'long',
												day: 'numeric'
											})}
										</p>
									</div>
									<div className="md:col-span-2 bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
											<MapPin className="w-4 h-4" />
											Address
										</label>
										<p className="text-lg text-[#0F2D20] font-semibold">{driverDetails.address}</p>
									</div>
								</div>
							</div>

							{/* License Information */}
							<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
								<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
									<div className="bg-[#B1CBC9] p-3 rounded-full">
										<CreditCard className="w-6 h-6 text-[#0F2D20]" />
									</div>
									<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">License Information</h2>
								</div>
								<div className="space-y-6">
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">License Number</label>
										<p className="text-xl text-[#0F2D20] font-mono font-bold">{driverDetails.licenseNumber}</p>
									</div>
									{driverDetails.licenseImagePath && (
										<div>
											<label className="text-sm font-semibold text-[#0F2D20]/80 mb-3 block">License Image</label>
											<div className="relative group">
												<img
													src={getImageUrl(driverDetails.licenseImagePath) || ''}
													alt="Driver License"
													className="max-w-md w-full rounded-xl border-2 border-[#0F2D20]/20 shadow-md hover:shadow-2xl transition-all duration-200 cursor-pointer group-hover:scale-[1.02]"
													onClick={() => window.open(getImageUrl(driverDetails.licenseImagePath) || '', '_blank')}
												/>
												<p className="text-xs text-[#0F2D20]/50 mt-2 italic">Click to view full size</p>
											</div>
										</div>
									)}
								</div>
							</div>

							{/* Vehicle Information */}
							<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
								<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
									<div className="bg-[#B1CBC9] p-3 rounded-full">
										<Truck className="w-6 h-6 text-[#0F2D20]" />
									</div>
									<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Vehicle Information</h2>
								</div>
								<div className="grid md:grid-cols-3 gap-6 mb-6">
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">Vehicle Type</label>
										<p className="text-lg text-[#0F2D20] font-semibold capitalize">{driverDetails.vehicleType}</p>
									</div>
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">Vehicle Model</label>
										<p className="text-lg text-[#0F2D20] font-semibold">{driverDetails.vehicleModel}</p>
									</div>
									<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
										<label className="text-sm font-semibold text-[#0F2D20]/60 mb-2 block">Vehicle Number</label>
										<p className="text-lg text-[#0F2D20] font-mono font-bold">{driverDetails.vehicleNumber}</p>
									</div>
								</div>
								{driverDetails.vehicleImagePath && (
									<div>
										<label className="text-sm font-semibold text-[#0F2D20]/80 mb-3 block">Vehicle Image</label>
										<div className="relative group">
											<img
												src={getImageUrl(driverDetails.vehicleImagePath) || ''}
												alt="Vehicle"
												className="max-w-md w-full rounded-xl border-2 border-[#0F2D20]/20 shadow-md hover:shadow-2xl transition-all duration-200 cursor-pointer group-hover:scale-[1.02]"
												onClick={() => window.open(getImageUrl(driverDetails.vehicleImagePath) || '', '_blank')}
											/>
											<p className="text-xs text-[#0F2D20]/50 mt-2 italic">Click to view full size</p>
										</div>
									</div>
								)}
							</div>

							{/* Profile Image */}
							{driverDetails.profileImagePath && (
								<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10 hover:shadow-xl transition-shadow duration-200">
									<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
										<div className="bg-[#B1CBC9] p-3 rounded-full">
											<User className="w-6 h-6 text-[#0F2D20]" />
										</div>
										<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Profile Image</h2>
									</div>
									<div className="flex flex-col items-center">
										<div className="relative group">
											<img
												src={getImageUrl(driverDetails.profileImagePath) || ''}
												alt="Profile"
												className="w-56 h-56 rounded-full object-cover border-4 border-[#0F2D20] shadow-xl hover:shadow-2xl transition-all duration-200 cursor-pointer group-hover:scale-105"
												onClick={() => window.open(getImageUrl(driverDetails.profileImagePath) || '', '_blank')}
											/>
											<div className="absolute inset-0 rounded-full bg-[#0F2D20]/0 group-hover:bg-[#0F2D20]/10 transition-all duration-200"></div>
										</div>
										<p className="text-xs text-[#0F2D20]/50 mt-4 italic">Click to view full size</p>
									</div>
								</div>
							)}
						</>
					) : (
						<div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200 text-yellow-700 px-6 py-4 rounded-xl shadow-lg">
							<p className="font-semibold text-lg mb-2">No driver details found</p>
							<p className="text-sm">Please complete your driver registration.</p>
						</div>
					)}
				</div>
			</div>
		</>
	);
};

export default DriverDashboard;
