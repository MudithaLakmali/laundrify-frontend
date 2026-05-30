"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import { User, Truck, CreditCard, MapPin, Phone, Mail, Calendar, CheckCircle, Clock, Package, Navigation, ClipboardList, Building2 } from "lucide-react";
import { API_BASE } from "@/lib/auth";
import { useRequireAuth } from "@/lib/hooks";
import { useOrderApi } from "@/lib/hooks";
import { Order } from "@/lib/types";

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
	PENDING: "bg-yellow-100 text-yellow-800",
	ACCEPTED: "bg-blue-100 text-blue-800",
	DRIVER_ASSIGNED: "bg-indigo-100 text-indigo-800",
	PICKED_UP: "bg-purple-100 text-purple-800",
	DELIVERED: "bg-teal-100 text-teal-800",
	REVIEWED: "bg-amber-100 text-amber-800",
	SERVICE_COMPLETED: "bg-sky-100 text-sky-800",
	RECEIPT_UPLOADED: "bg-orange-100 text-orange-800",
	READY_FOR_DELIVERY: "bg-emerald-100 text-emerald-800",
	DELIVERY_ASSIGNED: "bg-cyan-100 text-cyan-800",
	DELIVERED_TO_CUSTOMER: "bg-emerald-100 text-emerald-800",
	COMPLETED: "bg-green-100 text-green-800",
	CANCELLED: "bg-gray-100 text-gray-600",
};

const STATUS_LABELS: Record<string, string> = {
	DRIVER_ASSIGNED: "Pickup Assigned",
	PICKED_UP: "Picked Up",
	DELIVERED: "Delivered to Laundry",
	REVIEWED: "Completed & Reviewed",
	READY_FOR_DELIVERY: "Ready for Return",
	DELIVERY_ASSIGNED: "Delivery Assigned",
	DELIVERED_TO_CUSTOMER: "Delivered to Customer",
	COMPLETED: "Completed",
};

// Helper function to convert file path to URL
const getImageUrl = (path: string | null): string | null => {
	if (!path) return null;
	// Replace backslashes with forward slashes and prepend API base
	const normalizedPath = path.replace(/\\/g, '/');
	return `${API_BASE}/${normalizedPath}`;
};

const DriverDashboard = () => {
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
		try {
			await assignDriverToOrder(orderId, driverDetails.id);
			await fetchAvailableOrders();
			await fetchMyOrders();
		} catch (err) {
			console.error(err);
		}
	};

	const handlePickup = async (orderId: string) => {
		try {
			await markPickedUp(orderId);
			await fetchMyOrders();
		} catch (err) {
			console.error(err);
		}
	};

	const handleDeliver = async (orderId: string) => {
		try {
			await markDelivered(orderId);
			await fetchMyOrders();
		} catch (err) {
			console.error(err);
		}
	};

	const handleDeliverToCustomer = async (orderId: string) => {
		try {
			await deliverToCustomer(orderId);
			await fetchMyOrders();
		} catch (err) {
			console.error(err);
		}
	};

	// Categorize my orders
	const activeDeliveries = myOrders.filter((o) => ["DRIVER_ASSIGNED", "PICKED_UP", "DELIVERY_ASSIGNED"].includes(o.status));
	const completedDeliveries = myOrders.filter((o) => ["DELIVERED", "REVIEWED", "SERVICE_COMPLETED", "RECEIPT_UPLOADED", "READY_FOR_DELIVERY", "DELIVERED_TO_CUSTOMER", "COMPLETED"].includes(o.status));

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
				<div className="max-w-7xl mx-auto space-y-6">
					{/* Header */}
					<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
						<div className="flex items-center justify-between">
							<div>
								<h1 className="text-4xl font-bold text-[#0F2D20] mb-2 font-[Changa_One]">Driver Dashboard</h1>
								<p className="text-[#0F2D20]/70 text-lg flex items-center gap-2">
									<User className="w-5 h-5" />
									Welcome back, {user.name}!
								</p>
							</div>
							<div className="flex items-center gap-3">
								{availableOrders.length > 0 && (
									<div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-md animate-pulse">
										<span className="font-semibold">{availableOrders.length} Available</span>
									</div>
								)}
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
					</div>

					<div className="grid lg:grid-cols-[260px_1fr] gap-6">
						{/* Sidebar Navigation */}
						<aside className="bg-[#FEFEFE]/50 backdrop-blur-sm rounded-2xl shadow-lg p-4 border border-[#0F2D20]/10 h-fit">
							<button
								onClick={() => { setActiveSection("available"); fetchAvailableOrders(); }}
								className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition ${
									activeSection === "available" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
								}`}
							>
								<span className="flex items-center gap-2 font-medium">
									<Navigation className="w-4 h-4" /> Available Orders
									{availableOrders.length > 0 && (
										<span className="ml-auto bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">{availableOrders.length}</span>
									)}
								</span>
							</button>
							<button
								onClick={() => { setActiveSection("deliveries"); fetchMyOrders(); }}
								className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition ${
									activeSection === "deliveries" ? "bg-[#0F2D20] text-white" : "bg-white/70 text-[#0F2D20] hover:bg-white"
								}`}
							>
								<span className="flex items-center gap-2 font-medium">
									<ClipboardList className="w-4 h-4" /> My Deliveries
									{activeDeliveries.length > 0 && (
										<span className="ml-auto bg-indigo-500 text-white text-xs px-2 py-0.5 rounded-full">{activeDeliveries.length}</span>
									)}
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
							{/* Available Orders */}
							{activeSection === "available" && (
								<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
									<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
										<div className="bg-[#B1CBC9] p-3 rounded-full">
											<Navigation className="w-6 h-6 text-[#0F2D20]" />
										</div>
										<div>
											<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Available Orders</h2>
											<p className="text-sm text-[#0F2D20]/50">
												Orders near {driverDetails?.city || "your location"}{driverDetails?.district ? `, ${driverDetails.district}` : ""}
											</p>
										</div>
									</div>

									{ordersLoading ? (
										<div className="py-8 text-center">
											<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0F2D20] mx-auto mb-3" />
											<p className="text-sm text-[#0F2D20]/60">Loading available orders...</p>
										</div>
									) : availableOrders.length === 0 ? (
										<div className="py-8 text-center text-[#0F2D20]/50">
											<Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
											<p>No available orders in your area right now</p>
											<p className="text-sm mt-1">Check back later for new deliveries</p>
										</div>
									) : (
										<div className="space-y-3">
											{availableOrders.map((order) => (
												<div key={order.orderId} className="bg-white/60 border border-[#0F2D20]/10 rounded-xl p-5 hover:shadow-md transition">
													<div className="flex items-start justify-between gap-4">
														<div className="flex-1">
															<div className="flex items-center gap-2 flex-wrap">
																<p className="font-semibold text-[#0F2D20]">Order #{order.orderId.slice(-8)}</p>
																{order.status === "READY_FOR_DELIVERY" ? (
																	<span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
																		Deliver Back to Customer
																	</span>
																) : (
																	<span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
																		Ready for Pickup
																	</span>
																)}
															</div>
															<div className="mt-2 space-y-1 text-sm text-[#0F2D20]/80">
																{order.status === "READY_FOR_DELIVERY" ? (
																	<>
																		{order.laundryName && (
																			<p className="flex items-center gap-2">
																				<Building2 className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Pickup from Laundry: <span className="font-medium">{order.laundryName}</span>
																				{order.laundryAddress && <span className="text-[#0F2D20]/50">• {order.laundryAddress}</span>}
																			</p>
																		)}
																		{order.customerName && (
																			<p className="flex items-center gap-2">
																				<User className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Deliver to Customer: <span className="font-medium">{order.customerName}</span>
																				{order.customerPhone && <span className="text-[#0F2D20]/50">• {order.customerPhone}</span>}
																			</p>
																		)}
																		{order.pickupAddress && (
																			<p className="flex items-center gap-2">
																				<MapPin className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Delivery Address: {order.pickupAddress}{order.pickupCity ? `, ${order.pickupCity}` : ""}
																			</p>
																		)}
																	</>
																) : (
																	<>
																		{order.customerName && (
																			<p className="flex items-center gap-2">
																				<User className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Pickup from Customer: <span className="font-medium">{order.customerName}</span>
																				{order.customerPhone && <span className="text-[#0F2D20]/50">• {order.customerPhone}</span>}
																			</p>
																		)}
																		{order.pickupAddress && (
																			<p className="flex items-center gap-2">
																				<MapPin className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Pickup Address: {order.pickupAddress}{order.pickupCity ? `, ${order.pickupCity}` : ""}
																			</p>
																		)}
																		{order.laundryName && (
																			<p className="flex items-center gap-2">
																				<Package className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																				Deliver to Laundry: <span className="font-medium">{order.laundryName}</span>
																				{order.laundryAddress && <span className="text-[#0F2D20]/50">• {order.laundryAddress}</span>}
																			</p>
																		)}
																	</>
																)}
																<p className="flex items-center gap-2">
																	<Truck className="w-3.5 h-3.5 text-[#0F2D20]/50" />
																	Service: {order.serviceType || "Standard"} • {order.items?.length || 0} item(s)
																</p>
															</div>
															<p className="mt-2 text-xs text-[#0F2D20]/40">
																{order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
															</p>
														</div>

														<button
															onClick={() => handleAcceptDelivery(order.orderId)}
															className="px-5 py-2.5 bg-gradient-to-r from-[#0F2D20] to-[#1a5a3a] text-white rounded-xl text-sm font-medium hover:shadow-lg transition flex items-center gap-2 whitespace-nowrap"
														>
															<Truck className="w-4 h-4" /> Accept Delivery
														</button>
													</div>
												</div>
											))}
										</div>
									)}
								</div>
							)}

							{/* My Deliveries */}
							{activeSection === "deliveries" && (
								<div className="space-y-6">
									{/* Active Deliveries */}
									<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
										<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
											<div className="bg-[#B1CBC9] p-3 rounded-full">
												<Truck className="w-6 h-6 text-[#0F2D20]" />
											</div>
											<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Active Deliveries</h2>
										</div>

										{activeDeliveries.length === 0 ? (
											<div className="py-6 text-center text-[#0F2D20]/50">
												<Truck className="w-10 h-10 mx-auto mb-3 opacity-30" />
												<p className="text-sm">No active deliveries</p>
											</div>
										) : (
											<div className="space-y-3">
												{activeDeliveries.map((order) => (
													<div key={order.orderId} className="bg-white/60 border border-[#0F2D20]/10 rounded-xl p-5 hover:shadow-md transition">
														<div className="flex items-start justify-between gap-4">
															<div className="flex-1">
																<div className="flex items-center gap-2 flex-wrap">
																	<p className="font-semibold text-[#0F2D20]">Order #{order.orderId.slice(-8)}</p>
																	<span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || ""}`}>
																		{STATUS_LABELS[order.status] || order.status}
																	</span>
																</div>
																<div className="mt-2 space-y-1 text-sm text-[#0F2D20]/80">
																	{order.customerName && (
																		<p><span className="text-[#0F2D20]/50">Customer:</span> {order.customerName} {order.customerPhone ? `• ${order.customerPhone}` : ""}</p>
																	)}
																	{order.pickupAddress && (
																		<p className="flex items-center gap-1">
																			<MapPin className="w-3 h-3 text-[#0F2D20]/50" />
																			<span className="text-[#0F2D20]/50">Pickup:</span> {order.pickupAddress}{order.pickupCity ? `, ${order.pickupCity}` : ""}
																		</p>
																	)}
																	{order.laundryName && (
																		<p><span className="text-[#0F2D20]/50">Deliver to:</span> {order.laundryName}{order.laundryAddress ? ` • ${order.laundryAddress}` : ""}</p>
																	)}
																</div>
															</div>

															<div className="flex flex-col gap-2 flex-shrink-0">
																{order.status === "DRIVER_ASSIGNED" && (
																	<button
																		onClick={() => handlePickup(order.orderId)}
																		className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition flex items-center gap-1.5"
																	>
																		<Package className="w-4 h-4" /> Mark Picked Up
																	</button>
																)}
																{order.status === "PICKED_UP" && (
																	<button
																		onClick={() => handleDeliver(order.orderId)}
																		className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition flex items-center gap-1.5"
																	>
																		<CheckCircle className="w-4 h-4" /> Mark Delivered
																	</button>
																)}
																{order.status === "DELIVERY_ASSIGNED" && (
																	<button
																		onClick={() => handleDeliverToCustomer(order.orderId)}
																		className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition flex items-center gap-1.5 whitespace-nowrap"
																	>
																		<CheckCircle className="w-4 h-4" /> Mark Delivered to Customer
																	</button>
																)}
															</div>
														</div>
													</div>
												))}
											</div>
										)}
									</div>

									{/* Completed Deliveries */}
									<div className="bg-[#FEFEFE]/40 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-[#0F2D20]/10">
										<div className="flex items-center gap-3 mb-6 border-b border-[#0F2D20]/20 pb-4">
											<div className="bg-[#B1CBC9] p-3 rounded-full">
												<CheckCircle className="w-6 h-6 text-[#0F2D20]" />
											</div>
											<h2 className="text-2xl font-bold text-[#0F2D20] font-[Changa_One]">Completed Deliveries</h2>
											<span className="text-sm text-[#0F2D20]/50 bg-[#0F2D20]/5 px-2 py-0.5 rounded-full">{completedDeliveries.length}</span>
										</div>

										{completedDeliveries.length === 0 ? (
											<div className="py-6 text-center text-[#0F2D20]/50">
												<p className="text-sm">No completed deliveries yet</p>
											</div>
										) : (
											<div className="space-y-3">
												{completedDeliveries.map((order) => (
													<div key={order.orderId} className="bg-white/60 border border-[#0F2D20]/10 rounded-xl p-4">
														<div className="flex items-center justify-between">
															<div>
																<p className="font-semibold text-[#0F2D20]">Order #{order.orderId.slice(-8)}</p>
																<p className="text-sm text-[#0F2D20]/60 mt-1">
																	{order.customerName} → {order.laundryName}
																</p>
															</div>
															<div className="text-right">
																<span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || ""}`}>
																	{STATUS_LABELS[order.status] || order.status}
																</span>
																{order.totalPrice != null && order.totalPrice > 0 && (
																	<p className="text-sm font-medium text-[#0F2D20] mt-1">LKR {order.totalPrice.toFixed(2)}</p>
																)}
															</div>
														</div>
													</div>
												))}
											</div>
										)}
									</div>
								</div>
							)}

							{/* Profile Section */}
							{activeSection === "profile" && driverDetails && (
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
												<p className="text-lg text-[#0F2D20] font-semibold">{user.name}</p>
											</div>
											<div className="bg-white/50 rounded-lg p-4 border-l-4 border-[#0F2D20]">
												<label className="text-sm font-semibold text-[#0F2D20]/60 flex items-center gap-2 mb-2">
													<Mail className="w-4 h-4" />
													Email
												</label>
												<p className="text-lg text-[#0F2D20] font-semibold">{user.email}</p>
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
												{(driverDetails.city || driverDetails.district || driverDetails.province) && (
													<p className="text-sm text-[#0F2D20]/60 mt-1">
														{[driverDetails.city, driverDetails.district, driverDetails.province].filter(Boolean).join(", ")}
													</p>
												)}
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
							)}

							{activeSection === "profile" && !driverDetails && (
								<div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200 text-yellow-700 px-6 py-4 rounded-xl shadow-lg">
									<p className="font-semibold text-lg mb-2">No driver details found</p>
									<p className="text-sm">Please complete your driver registration.</p>
								</div>
							)}
						</section>
					</div>
				</div>
			</div>
		</>
	);
};

export default DriverDashboard;
