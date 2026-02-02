"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import { API_BASE_URL, AuthResponse, parseAuthResponse } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";

type DriverDetailsData = {
	licenseNumber: string;
	vehicleType: string;
	vehicleModel: string;
	vehicleNumber: string;
	phoneNumber: string;
	address: string;
	licenseImage: File | null;
	vehicleImage: File | null;
	profileImage: File | null;
};

export default function Signup() {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [role, setRole] = useState("customer");
	const [status, setStatus] = useState<AuthResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [registrationStep, setRegistrationStep] = useState<"signup" | "driver-details">("signup");
	const [tempUserId, setTempUserId] = useState<string | null>(null);
	const [driverDetails, setDriverDetails] = useState<DriverDetailsData>({
		licenseNumber: "",
		vehicleType: "",
		vehicleModel: "",
		vehicleNumber: "",
		phoneNumber: "",
		address: "",
		licenseImage: null,
		vehicleImage: null,
		profileImage: null,
	});

	const router = useRouter();
	const { login, user, isAuthenticated } = useAuth();

	useEffect(() => {
		if (isAuthenticated && user?.role) {
			const rolePath = user.role.toLowerCase();
			router.push(`/${rolePath}/dashboard`);
		}
	}, [isAuthenticated, user, router]);

	const handleDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setDriverDetails((prev) => ({ ...prev, [name]: value }));
	};

	const handleFileChange =
		(field: keyof Pick<DriverDetailsData, "licenseImage" | "vehicleImage" | "profileImage">) =>
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0] || null;
			setDriverDetails((prev) => ({ ...prev, [field]: file }));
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
			const response = await fetch(`${API_BASE_URL}/signup`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name,
					email,
					password,
					confirmPassword,
					role: role.toUpperCase(),
				}),
			});
			const data = await parseAuthResponse(response);
			console.log("[Signup] /signup response:", data);
			setStatus(data);

			if (data.success && data.userId && data.token) {
				if (role === "driver") {
					setTempUserId(data.userId);
					setRegistrationStep("driver-details");
					setStatus({ ...data, message: "Step 1 complete. Please provide driver details." });
				} else {
					login(
						{
							userId: data.userId,
							email: data.email!,
							name: data.name!,
							role: data.role!,
						},
						data.token,
						data.refreshToken
					);
					router.push(`/${role}/dashboard`);
				}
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

		if (!tempUserId) {
			setStatus({
				success: false,
				message: "User ID not found. Please signup again.",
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

		try {
			const formData = new FormData();
			formData.append("userId", tempUserId);
			formData.append("licenseNumber", driverDetails.licenseNumber);
			formData.append("vehicleType", driverDetails.vehicleType);
			formData.append("vehicleModel", driverDetails.vehicleModel);
			formData.append("vehicleNumber", driverDetails.vehicleNumber);
			formData.append("phoneNumber", driverDetails.phoneNumber);
			formData.append("address", driverDetails.address);

			if (driverDetails.licenseImage) formData.append("licenseImage", driverDetails.licenseImage);
			if (driverDetails.vehicleImage) formData.append("vehicleImage", driverDetails.vehicleImage);
			if (driverDetails.profileImage) formData.append("profileImage", driverDetails.profileImage);

			const res = await fetch(`${API_BASE_URL}/complete-driver-registration`, {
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
								<label htmlFor="role" className="block text-sm font-medium mb-1">Role</label>
								<select
									id="role"
									value={role}
									onChange={(e) => setRole(e.target.value)}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
								>
									<option value="customer">Customer</option>
									<option value="driver">Driver</option>
									<option value="laundry">Laundry</option>
								</select>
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
				) : (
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
							<div className="grid md:grid-cols-3 gap-4">
								<div>
									<label className="block text-sm font-medium mb-1">License Image *</label>
									<input type="file" accept="image/*" onChange={handleFileChange("licenseImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
									{driverDetails.licenseImage && <p className="text-xs text-green-600 mt-1">✓ {driverDetails.licenseImage.name}</p>}
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Vehicle Image *</label>
									<input type="file" accept="image/*" onChange={handleFileChange("vehicleImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
									{driverDetails.vehicleImage && <p className="text-xs text-green-600 mt-1">✓ {driverDetails.vehicleImage.name}</p>}
								</div>
								<div>
									<label className="block text-sm font-medium mb-1">Profile Image *</label>
									<input type="file" accept="image/*" onChange={handleFileChange("profileImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
									{driverDetails.profileImage && <p className="text-xs text-green-600 mt-1">✓ {driverDetails.profileImage.name}</p>}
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
				)}
			</main>
		</>
	);
}