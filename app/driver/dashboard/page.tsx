"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/contexts/AuthContext";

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
			router.push("/login");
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

				const url = `http://localhost:8080/api/driver/${authContext.user.userId}`;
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
		return <div className="p-6">Loading...</div>;
	}

	if (loading) {
		return (
			<div className="p-6 flex items-center justify-center min-h-screen">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#102D1F] mx-auto mb-4"></div>
					<p className="text-gray-600">Loading driver details...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="p-6">
				<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
					<p className="font-semibold">Error</p>
					<p className="text-sm">{error}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50 p-6">
			<div className="max-w-6xl mx-auto space-y-6">
				{/* Header */}
				<div className="bg-white rounded-lg shadow-md p-6">
					<h1 className="text-3xl font-bold text-[#102D1F] mb-2">Driver Dashboard</h1>
					<p className="text-gray-600">Welcome back, {authContext.user.name}!</p>
				</div>

				{driverDetails ? (
					<>
						{/* Personal Information */}
						<div className="bg-white rounded-lg shadow-md p-6">
							<h2 className="text-xl font-semibold text-[#102D1F] mb-4 border-b pb-2">Personal Information</h2>
							<div className="grid md:grid-cols-2 gap-4">
								<div>
									<label className="text-sm font-medium text-gray-500">Full Name</label>
									<p className="text-lg text-gray-900">{authContext.user.name}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Email</label>
									<p className="text-lg text-gray-900">{authContext.user.email}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Phone Number</label>
									<p className="text-lg text-gray-900">{driverDetails.phoneNumber}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Verification Status</label>
									<p className={`text-lg font-semibold ${driverDetails.verified ? 'text-green-600' : 'text-yellow-600'}`}>
										{driverDetails.verified ? '✓ Verified' : '⏳ Pending Verification'}
									</p>
								</div>
								<div className="md:col-span-2">
									<label className="text-sm font-medium text-gray-500">Address</label>
									<p className="text-lg text-gray-900">{driverDetails.address}</p>
								</div>
							</div>
						</div>

						{/* License Information */}
						<div className="bg-white rounded-lg shadow-md p-6">
							<h2 className="text-xl font-semibold text-[#102D1F] mb-4 border-b pb-2">License Information</h2>
							<div className="space-y-4">
								<div>
									<label className="text-sm font-medium text-gray-500">License Number</label>
									<p className="text-lg text-gray-900 font-mono">{driverDetails.licenseNumber}</p>
								</div>
								{driverDetails.licenseImagePath && (
									<div>
										<label className="text-sm font-medium text-gray-500 block mb-2">License Image</label>
										<img
											src={getImageUrl(driverDetails.licenseImagePath) || ''}
											alt="Driver License"
											className="max-w-md rounded-lg border border-gray-300 shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
											onClick={() => window.open(getImageUrl(driverDetails.licenseImagePath) || '', '_blank')}
										/>
										<p className="text-xs text-gray-500 mt-1">Click to view full size</p>
									</div>
								)}
							</div>
						</div>

						{/* Vehicle Information */}
						<div className="bg-white rounded-lg shadow-md p-6">
							<h2 className="text-xl font-semibold text-[#102D1F] mb-4 border-b pb-2">Vehicle Information</h2>
							<div className="grid md:grid-cols-3 gap-4 mb-4">
								<div>
									<label className="text-sm font-medium text-gray-500">Vehicle Type</label>
									<p className="text-lg text-gray-900 capitalize">{driverDetails.vehicleType}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Vehicle Model</label>
									<p className="text-lg text-gray-900">{driverDetails.vehicleModel}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Vehicle Number</label>
									<p className="text-lg text-gray-900 font-mono">{driverDetails.vehicleNumber}</p>
								</div>
							</div>
							{driverDetails.vehicleImagePath && (
								<div>
									<label className="text-sm font-medium text-gray-500 block mb-2">Vehicle Image</label>
									<img
										src={getImageUrl(driverDetails.vehicleImagePath) || ''}
										alt="Vehicle"
										className="max-w-md rounded-lg border border-gray-300 shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
										onClick={() => window.open(getImageUrl(driverDetails.vehicleImagePath) || '', '_blank')}
									/>
									<p className="text-xs text-gray-500 mt-1">Click to view full size</p>
								</div>
							)}
						</div>

						{/* Profile Image */}
						{driverDetails.profileImagePath && (
							<div className="bg-white rounded-lg shadow-md p-6">
								<h2 className="text-xl font-semibold text-[#102D1F] mb-4 border-b pb-2">Profile Image</h2>
								<div className="flex flex-col items-center">
									<img
										src={getImageUrl(driverDetails.profileImagePath) || ''}
										alt="Profile"
										className="w-48 h-48 rounded-full object-cover border-4 border-[#102D1F] shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
										onClick={() => window.open(getImageUrl(driverDetails.profileImagePath) || '', '_blank')}
									/>
									<p className="text-xs text-gray-500 mt-2">Click to view full size</p>
								</div>
							</div>
						)}

						{/* Account Info */}
						<div className="bg-white rounded-lg shadow-md p-6">
							<h2 className="text-xl font-semibold text-[#102D1F] mb-4 border-b pb-2">Account Information</h2>
							<div className="grid md:grid-cols-2 gap-4">
								<div>
									<label className="text-sm font-medium text-gray-500">Driver ID</label>
								<p className="text-lg text-gray-900 font-mono">{driverDetails.id}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">User ID</label>
								<p className="text-lg text-gray-900 font-mono">{driverDetails.userId}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">Registration Date</label>
								
									<p className="text-lg text-gray-900 font-mono">{driverDetails.id}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">User ID</label>
									<p className="text-lg text-gray-900 font-mono">{driverDetails.userId}</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Registration Date</label>
									<p className="text-lg text-gray-900">
										{new Date(driverDetails.createdAt).toLocaleDateString('en-US', {
											year: 'numeric',
											month: 'long',
											day: 'numeric'
										})}
									</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">Registration Time</label>
									<p className="text-lg text-gray-900">
										{new Date(driverDetails.createdAt).toLocaleTimeString('en-US')}
									</p>
								</div>
							</div>
						</div>
					</>
				) : (
					<div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
						<p className="font-semibold">No driver details found</p>
						<p className="text-sm">Please complete your driver registration.</p>
					</div>
				)}
			</div>
		</div>
	);
};

export default DriverDashboard;
