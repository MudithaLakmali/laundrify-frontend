"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import { API_BASE_URL, AuthResponse, parseAuthResponse } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";

type DriverDetailsData = {
	licenseNumber: string;
	licenseExpiryDate: string;
	vehicleType: string;
	vehicleModel: string;
	vehicleNumber: string;
	phoneNumber: string;
	address: string;
	selfieImage: File | null;
	vehicleNumberPlateImage: File | null;
};

type LaundryDetailsData = {
	laundryName: string;
	location: string;
	contactNumber: string;
	alternateContactNumber: string;
	contactEmail: string;
	website: string;
	description: string;
	openingHours: string;
	closingHours: string;
	servicesOffered: string;
	logo: File | null;
	shopImage: File | null;
	additionalImage1: File | null;
	additionalImage2: File | null;
};

export default function Signup() {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [role, setRole] = useState("customer");
	const [status, setStatus] = useState<AuthResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [registrationStep, setRegistrationStep] = useState<"signup" | "driver-details" | "laundry-details">("signup");
	const [driverDetails, setDriverDetails] = useState<DriverDetailsData>({
		licenseNumber: "",
		licenseExpiryDate: "",
		vehicleType: "",
		vehicleModel: "",
		vehicleNumber: "",
		phoneNumber: "",
		address: "",
		selfieImage: null,
		vehicleNumberPlateImage: null,
	});

	const [laundryDetails, setLaundryDetails] = useState<LaundryDetailsData>({
		laundryName: "",
		location: "",
		contactNumber: "",
		alternateContactNumber: "",
		contactEmail: "",
		website: "",
		description: "",
		openingHours: "",
		closingHours: "",
		servicesOffered: "",
		logo: null,
		shopImage: null,
		additionalImage1: null,
		additionalImage2: null,
	});

	const router = useRouter();
	const { login, user, isAuthenticated } = useAuth();

	useEffect(() => {
		if (isAuthenticated && user?.role) {
			const rolePath = user.role.toLowerCase();
			router.replace(`/${rolePath}/dashboard`);
		}
	}, [isAuthenticated, user, router]);

	const handleDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setDriverDetails((prev) => ({ ...prev, [name]: value }));
	};

	const handleDriverFileChange =
		(field: "selfieImage" | "vehicleNumberPlateImage") =>
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0] ?? null;
			setDriverDetails((prev) => ({ ...prev, [field]: file }));
		};

	const handleLaundryDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setLaundryDetails((prev) => ({ ...prev, [name]: value }));
	};

	const handleLaundryFileChange =
		(field: "logo" | "shopImage" | "additionalImage1" | "additionalImage2") =>
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0] ?? null;
			setLaundryDetails((prev) => ({ ...prev, [field]: file }));
		};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (password !== confirmPassword) {
			setStatus({
				success: false,
				message: "Passwords do not match",
				token: null,
				refreshToken: null,
				userId: null,
				email: null,
				name: null,
				role: null,
			});
			return;
		}

		setLoading(true);
		setStatus(null);

		try {
			if (role === "driver") {
				setRegistrationStep("driver-details");
				setStatus({
					success: true,
					message: "Step 1 complete. Please provide driver details.",
					token: null,
					refreshToken: null,
					userId: null,
					email,
					name,
					role: "DRIVER",
				});
				return;
			}

			if (role === "laundry") {
				setRegistrationStep("laundry-details");
				setStatus({
					success: true,
					message: "Step 1 complete. Please provide laundry details.",
					token: null,
					refreshToken: null,
					userId: null,
					email,
					name,
					role: "LAUNDRY",
				});
				return;
			}

			const [firstName, ...lastParts] = name.trim().split(" ");
			const lastName = lastParts.join(" ") || "User";

			const response = await fetch(`${API_BASE_URL}/signup/customer`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					firstName: firstName || "Customer",
					lastName,
					email,
					password,
					phoneNumber: "+94000000000",
					address: "Address not provided",
					city: "Colombo",
					district: "Colombo",
					postalCode: "00000",
					province: "Western",
				}),
			});

			const data = await parseAuthResponse(response);
			console.log("[Signup] /signup/customer response:", data);
			setStatus(data);

			if (data.success && data.userId && data.token && data.role) {
				login(
					{
						userId: data.userId,
						email: data.email || email,
						name: data.name || name,
						role: data.role,
					},
					data.token
				);
				router.replace(`/${role}/dashboard`);
			}
		} catch (error) {
			setStatus({
				token: null,
				refreshToken: null,
				message: error instanceof Error ? error.message : "Unexpected error",
				success: false,
				userId: null,
				email: null,
				name: null,
				role: null,
			});
		} finally {
			setLoading(false);
		}
	};

	const handleCompleteDriverRegistration = async (e: React.FormEvent) => {
		e.preventDefault();

		setLoading(true);

		try {
			const [firstName, ...lastParts] = name.trim().split(" ");
			const lastName = lastParts.join(" ") || "Driver";

			const formData = new FormData();
			formData.append(
				"data",
				new Blob(
					[
						JSON.stringify({
							firstName: firstName || "Driver",
							lastName,
							email,
							password,
							confirmPassword,
							phoneNumber: driverDetails.phoneNumber,
							address: driverDetails.address,
							city: "Colombo",
							district: "Colombo",
							postalCode: "00000",
							province: "Western",
							licenseNumber: driverDetails.licenseNumber,
							licenseExpiryDate: driverDetails.licenseExpiryDate,
							vehicleType: driverDetails.vehicleType,
							vehicleModel: driverDetails.vehicleModel,
							vehicleNumber: driverDetails.vehicleNumber,
						}),
					],
					{ type: "application/json" }
				)
			);

			if (!driverDetails.selfieImage || !driverDetails.vehicleNumberPlateImage) {
				throw new Error("Please upload selfie image and vehicle number plate image.");
			}

			formData.append("selfieImage", driverDetails.selfieImage);
			formData.append("vehicleNumberPlateImage", driverDetails.vehicleNumberPlateImage);

			const res = await fetch(`${API_BASE_URL}/signup/driver`, {
				method: "POST",
				body: formData,
			});

			const payload = await parseAuthResponse(res);
			console.log("[Signup] complete-driver-registration response:", payload);
			setStatus(payload);

			if (payload.success) {
				alert("Driver registration completed successfully! Please login to continue.");
				router.push("/login");
			}
		} catch (err) {
			const message = err instanceof Error ? err.message : "Unexpected error";
			setStatus({
				success: false,
				message,
				token: null,
				refreshToken: null,
				userId: null,
				email: null,
				name: null,
				role: null,
			});
		} finally {
			setLoading(false);
		}
	};

	const handleCompleteLaundryRegistration = async (e: React.FormEvent) => {
		e.preventDefault();

		setLoading(true);

		try {
			const [ownerFirstName, ...ownerLastParts] = name.trim().split(" ");
			const ownerLastName = ownerLastParts.join(" ") || "Owner";

			const formData = new FormData();
			formData.append(
				"data",
				new Blob(
					[
						JSON.stringify({
							email,
							password,
							confirmPassword,
							laundryName: laundryDetails.laundryName,
							businessRegistrationNumber: "BRN-PLACEHOLDER",
							taxId: "TAX-PLACEHOLDER",
							description: laundryDetails.description,
							openingHours: laundryDetails.openingHours,
							closingHours: laundryDetails.closingHours,
							servicesOffered: laundryDetails.servicesOffered,
							ownerFirstName: ownerFirstName || "Owner",
							ownerLastName,
							ownerEmail: email,
							address: laundryDetails.location,
							city: "Colombo",
							district: "Colombo",
							postalCode: "00000",
							province: "Western",
							contactNumber: laundryDetails.contactNumber,
						}),
					],
					{ type: "application/json" }
				)
			);

			if (laundryDetails.logo) formData.append("logo", laundryDetails.logo);
			if (laundryDetails.shopImage) formData.append("shopImage", laundryDetails.shopImage);
			if (laundryDetails.additionalImage1) formData.append("additionalImage1", laundryDetails.additionalImage1);
			if (laundryDetails.additionalImage2) formData.append("additionalImage2", laundryDetails.additionalImage2);

			const res = await fetch(`${API_BASE_URL}/signup/laundry`, {
				method: "POST",
				body: formData,
			});

			const payload = await parseAuthResponse(res);
			console.log("[Signup] complete-laundry-registration response:", payload);
			setStatus(payload);

			if (payload.success) {
				alert("Laundry registration completed successfully! Please login to continue.");
				router.push("/login");
			}
		} catch (err) {
			const message = err instanceof Error ? err.message : "Unexpected error";
			setStatus({
				success: false,
				message,
				token: null,
				refreshToken: null,
				userId: null,
				email: null,
				name: null,
				role: null,
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<>
			<Navbar />
			<main className="min-h-screen flex items-center justify-center bg-[#B1CBC9] text-[#102D1F] py-20">
				{registrationStep === "signup" ? (
					<div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
						<h1 className="text-3xl font-bold mb-6 text-center font-[Changa_One]">Sign Up</h1>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
								<input
									type="text"
									id="name"
									value={name}
									onChange={(e) => setName(e.target.value)}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
								/>
							</div>
							<div>
								<label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
								<input
									type="email"
									id="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
								/>
							</div>
							<div>
								<label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
								<input
									type="password"
									id="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
								/>
							</div>
							<div>
								<label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">Confirm Password</label>
								<input
									type="password"
									id="confirmPassword"
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium mb-3">I want to sign up as</label>
								<div className="grid grid-cols-3 gap-3">
									<button
										type="button"
										onClick={() => setRole("customer")}
										className={`p-4 rounded-lg border-2 transition-all ${
											role === "customer"
												? "border-[#102D1F] bg-[#102D1F] text-white shadow-lg"
												: "border-gray-300 bg-white text-gray-700 hover:border-[#102D1F] hover:bg-gray-50"
										}`}
									>
										<div className="flex flex-col items-center space-y-2">
											<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
											</svg>
											<span className="text-sm font-medium">Customer</span>
										</div>
									</button>
									<button
										type="button"
										onClick={() => setRole("driver")}
										className={`p-4 rounded-lg border-2 transition-all ${
											role === "driver"
												? "border-[#102D1F] bg-[#102D1F] text-white shadow-lg"
												: "border-gray-300 bg-white text-gray-700 hover:border-[#102D1F] hover:bg-gray-50"
										}`}
									>
										<div className="flex flex-col items-center space-y-2">
											<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
											</svg>
											<span className="text-sm font-medium">Driver</span>
										</div>
									</button>
									<button
										type="button"
										onClick={() => setRole("laundry")}
										className={`p-4 rounded-lg border-2 transition-all ${
											role === "laundry"
												? "border-[#102D1F] bg-[#102D1F] text-white shadow-lg"
												: "border-gray-300 bg-white text-gray-700 hover:border-[#102D1F] hover:bg-gray-50"
										}`}
									>
										<div className="flex flex-col items-center space-y-2">
											<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
											</svg>
											<span className="text-sm font-medium">Laundry</span>
										</div>
									</button>
								</div>
							</div>
							<button
								type="submit"
								className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 transition disabled:opacity-70"
								disabled={loading}
							>
								{loading ? "Signing Up..." : "Sign Up"}
							</button>
						</form>
						<p className="mt-4 text-center text-sm">
							Already have an account? <a href="/login" className="text-[#143F62] hover:underline">Login</a>
						</p>
						{status && (
							<div className={`mt-4 text-sm ${status.success ? "text-green-700" : "text-red-700"}`}>
								<p className="font-semibold">{status.message}</p>
							</div>
						)}
					</div>
				) : registrationStep === "driver-details" ? (
					<div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-2xl">
						<h1 className="text-2xl font-bold mb-4 font-[Changa_One]">Complete Driver Registration - Step 2</h1>
						<p className="text-sm text-gray-600 mb-6">Please provide additional details to complete your driver profile.</p>
						<form onSubmit={handleCompleteDriverRegistration} className="space-y-4">
							<div className="grid md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-medium mb-1">License Number *</label>
									<input name="licenseNumber" value={driverDetails.licenseNumber} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required />
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Phone Number *</label>
									<input name="phoneNumber" type="tel" value={driverDetails.phoneNumber} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required />
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">License Expiry Date *</label>
									<input name="licenseExpiryDate" type="date" value={driverDetails.licenseExpiryDate} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required />
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Vehicle Type *</label>
									<select name="vehicleType" value={driverDetails.vehicleType} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required>
										<option value="">Select Type</option>
										<option value="bike">Bike</option>
										<option value="car">Car</option>
										<option value="van">Van</option>
										<option value="truck">Truck</option>
									</select>
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Vehicle Model *</label>
									<input name="vehicleModel" value={driverDetails.vehicleModel} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required />
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Vehicle Number *</label>
									<input name="vehicleNumber" value={driverDetails.vehicleNumber} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" required />
								</div>
							</div>
							<div>
								<label className="block text-sm font-medium mb-1">Address *</label>
								<textarea name="address" value={driverDetails.address} onChange={handleDetailsChange} className="w-full px-3 py-2 border rounded-md" rows={3} required />
							</div>
							<div className="grid md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-medium mb-1">Selfie Image *</label>
									<input type="file" accept="image/*" onChange={handleDriverFileChange("selfieImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Vehicle Number Plate Image *</label>
									<input type="file" accept="image/*" onChange={handleDriverFileChange("vehicleNumberPlateImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
								</div>
							</div>
							<div className="flex gap-3">
								<button type="button" onClick={() => setRegistrationStep("signup")} className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600">
									Back
								</button>
								<button type="submit" className="flex-1 px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 disabled:opacity-70" disabled={loading}>
									{loading ? "Completing..." : "Complete Registration"}
								</button>
							</div>
						</form>
						{status && (
							<div className={`mt-4 text-sm ${status.success ? "text-green-700" : "text-red-700"}`}>
								<p className="font-semibold">{status.message}</p>
							</div>
						)}
					</div>
				) : registrationStep === "laundry-details" ? (
					<div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl">
						<h1 className="text-2xl font-bold mb-4 font-[Changa_One]">Complete Laundry Registration - Step 2</h1>
						<p className="text-sm text-gray-600 mb-6">Please provide your laundry business details to complete registration.</p>
						<form onSubmit={handleCompleteLaundryRegistration} className="space-y-6">
							{/* Basic Information */}
							<div className="space-y-4">
								<h2 className="text-lg font-semibold text-[#102D1F] border-b pb-2">Business Information</h2>
								<div className="grid md:grid-cols-2 gap-4">
									<div>
										<label className="block text-sm font-medium mb-1">Laundry Name *</label>
										<input 
											name="laundryName" 
											value={laundryDetails.laundryName} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Location *</label>
										<input 
											name="location" 
											value={laundryDetails.location} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Description *</label>
									<textarea 
										name="description" 
										value={laundryDetails.description} 
										onChange={handleLaundryDetailsChange} 
										className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										rows={3} 
										placeholder="Describe your laundry services..."
										required 
									/>
								</div>
							</div>

							{/* Contact Information */}
							<div className="space-y-4">
								<h2 className="text-lg font-semibold text-[#102D1F] border-b pb-2">Contact Information</h2>
								<div className="grid md:grid-cols-2 gap-4">
									<div>
										<label className="block text-sm font-medium mb-1">Primary Contact Number *</label>
										<input 
											name="contactNumber" 
											type="tel" 
											value={laundryDetails.contactNumber} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Alternate Contact Number</label>
										<input 
											name="alternateContactNumber" 
											type="tel" 
											value={laundryDetails.alternateContactNumber} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										/>
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Contact Email *</label>
										<input 
											name="contactEmail" 
											type="email" 
											value={laundryDetails.contactEmail} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Website</label>
										<input 
											name="website" 
											type="url" 
											value={laundryDetails.website} 
											onChange={handleLaundryDetailsChange} 
											placeholder="https://example.com"
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										/>
									</div>
								</div>
							</div>

							{/* Operating Hours */}
							<div className="space-y-4">
								<h2 className="text-lg font-semibold text-[#102D1F] border-b pb-2">Operating Hours</h2>
								<div className="grid md:grid-cols-2 gap-4">
									<div>
										<label className="block text-sm font-medium mb-1">Opening Time *</label>
										<input 
											name="openingHours" 
											type="time" 
											value={laundryDetails.openingHours} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Closing Time *</label>
										<input 
											name="closingHours" 
											type="time" 
											value={laundryDetails.closingHours} 
											onChange={handleLaundryDetailsChange} 
											className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
									</div>
								</div>
							</div>

							{/* Services */}
							<div className="space-y-4">
								<h2 className="text-lg font-semibold text-[#102D1F] border-b pb-2">Services Offered</h2>
								<div>
									<label className="block text-sm font-medium mb-1">Services *</label>
									<textarea 
										name="servicesOffered" 
										value={laundryDetails.servicesOffered} 
										onChange={handleLaundryDetailsChange} 
										className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										rows={3} 
										placeholder="e.g., Dry cleaning, Wash & fold, Ironing, Express service..."
										required 
									/>
								</div>
							</div>

							{/* Images */}
							<div className="space-y-4">
								<h2 className="text-lg font-semibold text-[#102D1F] border-b pb-2">Images</h2>
								<div className="grid md:grid-cols-2 gap-4">
									<div>
										<label className="block text-sm font-medium mb-1">Business Logo *</label>
										<input 
											type="file" 
											accept="image/*" 
											onChange={handleLaundryFileChange("logo")} 
											className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
										{laundryDetails.logo && <p className="text-xs text-green-600 mt-1">✓ {laundryDetails.logo.name}</p>}
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Shop/Building Image *</label>
										<input 
											type="file" 
											accept="image/*" 
											onChange={handleLaundryFileChange("shopImage")} 
											className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
											required 
										/>
										{laundryDetails.shopImage && <p className="text-xs text-green-600 mt-1">✓ {laundryDetails.shopImage.name}</p>}
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Additional Image 1</label>
										<input 
											type="file" 
											accept="image/*" 
											onChange={handleLaundryFileChange("additionalImage1")} 
											className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										/>
										{laundryDetails.additionalImage1 && <p className="text-xs text-green-600 mt-1">✓ {laundryDetails.additionalImage1.name}</p>}
									</div>
									<div>
										<label className="block text-sm font-medium mb-1">Additional Image 2</label>
										<input 
											type="file" 
											accept="image/*" 
											onChange={handleLaundryFileChange("additionalImage2")} 
											className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#102D1F]" 
										/>
										{laundryDetails.additionalImage2 && <p className="text-xs text-green-600 mt-1">✓ {laundryDetails.additionalImage2.name}</p>}
									</div>
								</div>
							</div>

							<div className="flex gap-3">
								<button 
									type="button" 
									onClick={() => setRegistrationStep("signup")} 
									className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
								>
									Back
								</button>
								<button 
									type="submit" 
									className="flex-1 px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 transition disabled:opacity-70" 
									disabled={loading}
								>
									{loading ? "Completing..." : "Complete Registration"}
								</button>
							</div>
						</form>
						{status && (
							<div className={`mt-4 text-sm ${status.success ? "text-green-700" : "text-red-700"}`}>
								<p className="font-semibold">{status.message}</p>
							</div>
						)}
					</div>
				) : null}
			</main>
		</>
	);
}