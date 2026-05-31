"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import {
  AUTH_BASE_URL,
  getDashboardPathByRole,
  parseAuthResponse,
  toUserFromAuth,
} from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";
import { AuthResponse, UserRole } from "@/lib/types";

type SignupRole = UserRole | null;

type CustomerForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
  province: string;
};

type DriverForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
  province: string;
  zipCode: string;
  licenseNumber: string;
  licenseExpiryDate: string;
  vehicleType: string;
  vehicleModel: string;
  vehicleNumber: string;
  vehicleRegistrationNumber: string;
  vehicleInsuranceNumber: string;
  selfieImage: File | null;
  vehicleNumberPlateImage: File | null;
};

type LaundryForm = {
  email: string;
  password: string;
  confirmPassword: string;
  laundryName: string;
  businessRegistrationNumber: string;
  taxId: string;
  description: string;
  selectedServices: string[];
  otherServices: string;
  weekdayOpeningHours: string;
  weekdayClosingHours: string;
  weekendOpeningHours: string;
  weekendClosingHours: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerContactNumber: string;
  ownerEmail: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
  province: string;
  contactNumber: string;
  alternateContactNumber: string;
  website: string;
  logo: File | null;
  shopImage: File | null;
  additionalImage1: File | null;
  additionalImage2: File | null;
};

const initialCustomerForm: CustomerForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  phoneNumber: "",
  address: "",
  city: "",
  district: "",
  postalCode: "",
  province: "",
};

const initialDriverForm: DriverForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  phoneNumber: "",
  address: "",
  city: "",
  district: "",
  postalCode: "",
  province: "",
  zipCode: "",
  licenseNumber: "",
  licenseExpiryDate: "",
  vehicleType: "",
  vehicleModel: "",
  vehicleNumber: "",
  vehicleRegistrationNumber: "",
  vehicleInsuranceNumber: "",
  selfieImage: null,
  vehicleNumberPlateImage: null,
};

const initialLaundryForm: LaundryForm = {
  email: "",
  password: "",
  confirmPassword: "",
  laundryName: "",
  businessRegistrationNumber: "",
  taxId: "",
  description: "",
  selectedServices: [],
  otherServices: "",
  weekdayOpeningHours: "",
  weekdayClosingHours: "",
  weekendOpeningHours: "",
  weekendClosingHours: "",
  ownerFirstName: "",
  ownerLastName: "",
  ownerContactNumber: "",
  ownerEmail: "",
  address: "",
  city: "",
  district: "",
  postalCode: "",
  province: "",
  contactNumber: "",
  alternateContactNumber: "",
  website: "",
  logo: null,
  shopImage: null,
  additionalImage1: null,
  additionalImage2: null,
};

const DISTRICTS_BY_PROVINCE: Record<string, string[]> = {
  Western: ["Colombo", "Gampaha", "Kalutara"],
  Central: ["Kandy", "Matale", "Nuwara Eliya"],
  Southern: ["Galle", "Matara", "Hambantota"],
  Northern: ["Jaffna", "Kilinochchi", "Mannar", "Mullaitivu", "Vavuniya"],
  Eastern: ["Trincomalee", "Batticaloa", "Ampara"],
  NorthWestern: ["Kurunegala", "Puttalam"],
  NorthCentral: ["Anuradhapura", "Polonnaruwa"],
  Uva: ["Badulla", "Monaragala"],
  Sabaragamuwa: ["Ratnapura", "Kegalle"],
};

const CITIES_BY_DISTRICT: Record<string, string[]> = {
  Colombo: ["Colombo", "Maharagama", "Kotte", "Moratuwa"],
  Gampaha: ["Negombo", "Gampaha", "Wattala", "Ja-Ela"],
  Kalutara: ["Kalutara", "Panadura", "Beruwala"],
  Kandy: ["Kandy", "Peradeniya", "Katugastota"],
  Matale: ["Matale", "Dambulla"],
  "Nuwara Eliya": ["Nuwara Eliya", "Hatton"],
  Galle: ["Galle", "Ambalangoda", "Hikkaduwa"],
  Matara: ["Matara", "Weligama"],
  Hambantota: ["Hambantota", "Tangalle"],
  Jaffna: ["Jaffna", "Nallur"],
  Kilinochchi: ["Kilinochchi", "Pallai"],
  Mannar: ["Mannar", "Madhu"],
  Mullaitivu: ["Mullaitivu", "Puthukkudiyiruppu"],
  Vavuniya: ["Vavuniya", "Nedunkeni"],
  Trincomalee: ["Trincomalee", "Kinniya"],
  Batticaloa: ["Batticaloa", "Kattankudy"],
  Ampara: ["Ampara", "Kalmunai"],
  Kurunegala: ["Kurunegala", "Kuliyapitiya"],
  Puttalam: ["Puttalam", "Chilaw"],
  Anuradhapura: ["Anuradhapura", "Kekirawa"],
  Polonnaruwa: ["Polonnaruwa", "Kaduruwela"],
  Badulla: ["Badulla", "Bandarawela", "Ella"],
  Monaragala: ["Monaragala", "Wellawaya"],
  Ratnapura: ["Ratnapura", "Embilipitiya"],
  Kegalle: ["Kegalle", "Mawanella"],
};

const LAUNDRY_SERVICE_OPTIONS = [
  "Wash and Fold",
  "Dry Cleaning",
  "Ironing",
  "Steam Pressing",
  "Curtain Cleaning",
  "Carpet Cleaning",
  "Shoe Cleaning",
  "Leather Care",
  "Express Same Day Service",
  "Pickup and Delivery",
];

export default function Signup() {
  const [role, setRole] = useState<SignupRole>(null);
  const [status, setStatus] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [customerForm, setCustomerForm] = useState<CustomerForm>(initialCustomerForm);
  const [driverForm, setDriverForm] = useState<DriverForm>(initialDriverForm);
  const [laundryForm, setLaundryForm] = useState<LaundryForm>(initialLaundryForm);

  const router = useRouter();
  const { login, user, isAuthenticated, isHydrated } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;
    if (isAuthenticated && user?.role) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isHydrated, isAuthenticated, user, router]);

  const roleTitle = useMemo(() => {
    if (role === "CUSTOMER") return "Customer Registration";
    if (role === "DRIVER") return "Driver Registration";
    if (role === "LAUNDRY") return "Laundry Registration";
    return "";
  }, [role]);

  const onCustomerChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setCustomerForm((prev) => ({ ...prev, [name]: value }));
  };

  const onCustomerProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const province = e.target.value;
    setCustomerForm((prev) => ({ ...prev, province, district: "", city: "" }));
  };

  const onCustomerDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const district = e.target.value;
    setCustomerForm((prev) => ({ ...prev, district, city: "" }));
  };

  const onDriverChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setDriverForm((prev) => ({ ...prev, [name]: value }));
  };

  const onDriverProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const province = e.target.value;
    setDriverForm((prev) => ({ ...prev, province, district: "", city: "" }));
  };

  const onDriverDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const district = e.target.value;
    setDriverForm((prev) => ({ ...prev, district, city: "" }));
  };

  const onLaundryChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setLaundryForm((prev) => ({ ...prev, [name]: value }));
  };

  const onLaundryProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const province = e.target.value;
    setLaundryForm((prev) => ({
      ...prev,
      province,
      district: "",
      city: "",
    }));
  };

  const onLaundryDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const district = e.target.value;
    setLaundryForm((prev) => ({
      ...prev,
      district,
      city: "",
    }));
  };

  const onLaundryServiceToggle = (service: string) => {
    setLaundryForm((prev) => {
      const exists = prev.selectedServices.includes(service);
      return {
        ...prev,
        selectedServices: exists
          ? prev.selectedServices.filter((s) => s !== service)
          : [...prev.selectedServices, service],
      };
    });
  };

  const onDriverFileChange =
    (field: "selfieImage" | "vehicleNumberPlateImage") =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      setDriverForm((prev) => ({ ...prev, [field]: file }));
    };

  const onLaundryFileChange =
    (field: "logo" | "shopImage" | "additionalImage1" | "additionalImage2") =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      setLaundryForm((prev) => ({ ...prev, [field]: file }));
    };

  const completeAuth = (payload: AuthResponse) => {
    if (payload.success && (payload.role === "DRIVER" || payload.role === "LAUNDRY")) {
      router.push(`/pending-approval?role=${payload.role}`);
      return;
    }

    if (!(payload.success && payload.token && payload.role)) {
      return;
    }

    const sessionUser = toUserFromAuth(payload);
    if (!sessionUser) {
      throw new Error("Registration succeeded but session user data is incomplete.");
    }

    login(sessionUser, payload.token, payload.refreshToken);
    router.replace(getDashboardPathByRole(payload.role));
  };

  const submitCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (customerForm.password !== customerForm.confirmPassword) {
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
    try {
      const response = await fetch(`${AUTH_BASE_URL}/signup/customer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customerForm),
      });

      const data = await parseAuthResponse(response);
      setStatus(data);
      completeAuth(data);
    } catch (error) {
      setStatus({
        success: false,
        message: error instanceof Error ? error.message : "Unexpected error",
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

  const submitDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (driverForm.password !== driverForm.confirmPassword) {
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

    if (!driverForm.selfieImage || !driverForm.vehicleNumberPlateImage) {
      setStatus({
        success: false,
        message: "Selfie image and vehicle number plate image are required",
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
      formData.append(
        "data",
        new Blob(
          [
            JSON.stringify({
              email: driverForm.email,
              password: driverForm.password,
              confirmPassword: driverForm.confirmPassword,
              firstName: driverForm.firstName,
              lastName: driverForm.lastName,
              phoneNumber: driverForm.phoneNumber,
              licenseNumber: driverForm.licenseNumber,
              licenseExpiryDate: driverForm.licenseExpiryDate,
              vehicleType: driverForm.vehicleType,
              vehicleModel: driverForm.vehicleModel,
              vehicleNumber: driverForm.vehicleNumber,
              vehicleRegistrationNumber: driverForm.vehicleRegistrationNumber,
              vehicleInsuranceNumber: driverForm.vehicleInsuranceNumber,
              address: driverForm.address,
              city: driverForm.city,
              district: driverForm.district,
              postalCode: driverForm.postalCode,
              province: driverForm.province,
              zipCode: driverForm.zipCode,
            }),
          ],
          { type: "application/json" }
        )
      );

      formData.append("selfieImage", driverForm.selfieImage);
      formData.append("vehicleNumberPlateImage", driverForm.vehicleNumberPlateImage);

      const response = await fetch(`${AUTH_BASE_URL}/signup/driver`, {
        method: "POST",
        body: formData,
      });

      const data = await parseAuthResponse(response);
      setStatus(data);
      completeAuth(data);
    } catch (error) {
      setStatus({
        success: false,
        message: error instanceof Error ? error.message : "Unexpected error",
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

  const submitLaundry = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (laundryForm.password !== laundryForm.confirmPassword) {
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

    if (!laundryForm.logo || !laundryForm.shopImage) {
      setStatus({
        success: false,
        message: "Logo and shop image are required",
        token: null,
        refreshToken: null,
        userId: null,
        email: null,
        name: null,
        role: null,
      });
      return;
    }

    if (!laundryForm.weekdayOpeningHours || !laundryForm.weekdayClosingHours || !laundryForm.weekendOpeningHours || !laundryForm.weekendClosingHours) {
      setStatus({
        success: false,
        message: "Please provide both weekday and weekend opening/closing hours",
        token: null,
        refreshToken: null,
        userId: null,
        email: null,
        name: null,
        role: null,
      });
      return;
    }

    const parsedOtherServices = laundryForm.otherServices
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const services = [...laundryForm.selectedServices, ...parsedOtherServices];

    if (services.length === 0) {
      setStatus({
        success: false,
        message: "Please select at least one laundry service",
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
      formData.append(
        "data",
        new Blob(
          [
            JSON.stringify({
              email: laundryForm.email,
              password: laundryForm.password,
              confirmPassword: laundryForm.confirmPassword,
              laundryName: laundryForm.laundryName,
              businessRegistrationNumber: laundryForm.businessRegistrationNumber,
              taxId: laundryForm.taxId,
              description: laundryForm.description,
              servicesOffered: services.join(", "),
              openingHours: `Weekday ${laundryForm.weekdayOpeningHours} - ${laundryForm.weekdayClosingHours}`,
              closingHours: `Weekend ${laundryForm.weekendOpeningHours} - ${laundryForm.weekendClosingHours}`,
              ownerFirstName: laundryForm.ownerFirstName,
              ownerLastName: laundryForm.ownerLastName,
              ownerContactNumber: laundryForm.ownerContactNumber,
              ownerEmail: laundryForm.ownerEmail,
              address: laundryForm.address,
              city: laundryForm.city,
              district: laundryForm.district,
              postalCode: laundryForm.postalCode,
              province: laundryForm.province,
              contactNumber: laundryForm.contactNumber,
              alternateContactNumber: laundryForm.alternateContactNumber,
              website: laundryForm.website,
            }),
          ],
          { type: "application/json" }
        )
      );

      formData.append("logo", laundryForm.logo);
      formData.append("shopImage", laundryForm.shopImage);
      if (laundryForm.additionalImage1) formData.append("additionalImage1", laundryForm.additionalImage1);
      if (laundryForm.additionalImage2) formData.append("additionalImage2", laundryForm.additionalImage2);

      const response = await fetch(`${AUTH_BASE_URL}/signup/laundry`, {
        method: "POST",
        body: formData,
      });

      const data = await parseAuthResponse(response);
      setStatus(data);
      completeAuth(data);
    } catch (error) {
      setStatus({
        success: false,
        message: error instanceof Error ? error.message : "Unexpected error",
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

  const roleCard = (targetRole: UserRole, title: string, subtitle: string) => (
    <button
      type="button"
      onClick={() => {
        setRole(targetRole);
        setStatus(null);
      }}
      className={`text-left rounded-xl border-2 p-5 transition hover:shadow-lg ${
        role === targetRole
          ? "border-[#102D1F] bg-[#102D1F] text-white"
          : "border-gray-300 bg-white text-[#102D1F]"
      }`}
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className={`text-sm mt-1 ${role === targetRole ? "text-gray-100" : "text-gray-600"}`}>
        {subtitle}
      </p>
    </button>
  );

  const provinceOptions = Object.keys(DISTRICTS_BY_PROVINCE);

  // Laundry location options
  const laundryDistrictOptions = laundryForm.province ? DISTRICTS_BY_PROVINCE[laundryForm.province] || [] : [];
  const laundryCityOptions = laundryForm.district ? CITIES_BY_DISTRICT[laundryForm.district] || [] : [];

  // Customer location options
  const customerDistrictOptions = customerForm.province ? DISTRICTS_BY_PROVINCE[customerForm.province] || [] : [];
  const customerCityOptions = customerForm.district ? CITIES_BY_DISTRICT[customerForm.district] || [] : [];

  // Driver location options
  const driverDistrictOptions = driverForm.province ? DISTRICTS_BY_PROVINCE[driverForm.province] || [] : [];
  const driverCityOptions = driverForm.district ? CITIES_BY_DISTRICT[driverForm.district] || [] : [];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#B1CBC9] text-[#102D1F] py-24 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <h1 className="text-3xl font-bold font-[Changa_One] mb-2">Sign Up</h1>
          <p className="text-sm text-gray-600 mb-6">Step 1: Why are you signing up?</p>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {roleCard("CUSTOMER", "Customer", "Book laundry pickups and deliveries")}
            {roleCard("DRIVER", "Driver", "Accept and deliver laundry orders")}
            {roleCard("LAUNDRY", "Laundry", "Manage laundry operations and orders")}
          </div>

          {role && (
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">{roleTitle}</h2>
                <button
                  type="button"
                  onClick={() => setRole(null)}
                  className="text-sm text-[#143F62] hover:underline"
                >
                  Change role
                </button>
              </div>

              {role === "CUSTOMER" && (
                <form onSubmit={submitCustomer} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input name="firstName" value={customerForm.firstName} onChange={onCustomerChange} placeholder="First Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="lastName" value={customerForm.lastName} onChange={onCustomerChange} placeholder="Last Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="email" name="email" value={customerForm.email} onChange={onCustomerChange} placeholder="Email" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="tel" name="phoneNumber" value={customerForm.phoneNumber} onChange={onCustomerChange} placeholder="Phone Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="password" value={customerForm.password} onChange={onCustomerChange} placeholder="Password" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="confirmPassword" value={customerForm.confirmPassword} onChange={onCustomerChange} placeholder="Confirm Password" className="w-full px-3 py-2 border rounded-md" required />
                    <select name="province" value={customerForm.province} onChange={onCustomerProvinceChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select Province</option>
                      {provinceOptions.map((p) => (<option key={p} value={p}>{p}</option>))}
                    </select>
                    <select name="district" value={customerForm.district} onChange={onCustomerDistrictChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select District</option>
                      {customerDistrictOptions.map((d) => (<option key={d} value={d}>{d}</option>))}
                    </select>
                    <select name="city" value={customerForm.city} onChange={onCustomerChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select City</option>
                      {customerCityOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
                    </select>
                    <input name="postalCode" value={customerForm.postalCode} onChange={onCustomerChange} placeholder="Postal Code" className="w-full px-3 py-2 border rounded-md" required />
                  </div>
                  <textarea name="address" value={customerForm.address} onChange={onCustomerChange} placeholder="Address" rows={3} className="w-full px-3 py-2 border rounded-md" required />
                  <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 disabled:opacity-70">
                    {loading ? "Creating account..." : "Create Customer Account"}
                  </button>
                </form>
              )}

              {role === "DRIVER" && (
                <form onSubmit={submitDriver} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input name="firstName" value={driverForm.firstName} onChange={onDriverChange} placeholder="First Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="lastName" value={driverForm.lastName} onChange={onDriverChange} placeholder="Last Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="email" name="email" value={driverForm.email} onChange={onDriverChange} placeholder="Email" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="tel" name="phoneNumber" value={driverForm.phoneNumber} onChange={onDriverChange} placeholder="Phone Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="password" value={driverForm.password} onChange={onDriverChange} placeholder="Password" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="confirmPassword" value={driverForm.confirmPassword} onChange={onDriverChange} placeholder="Confirm Password" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="licenseNumber" value={driverForm.licenseNumber} onChange={onDriverChange} placeholder="License Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="date" name="licenseExpiryDate" value={driverForm.licenseExpiryDate} onChange={onDriverChange} className="w-full px-3 py-2 border rounded-md" required />
                    <select name="vehicleType" value={driverForm.vehicleType} onChange={onDriverChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Vehicle Type</option>
                      <option value="bike">Bike</option>
                      <option value="car">Car</option>
                      <option value="van">Van</option>
                      <option value="truck">Truck</option>
                    </select>
                    <input name="vehicleModel" value={driverForm.vehicleModel} onChange={onDriverChange} placeholder="Vehicle Model" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="vehicleNumber" value={driverForm.vehicleNumber} onChange={onDriverChange} placeholder="Vehicle Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="vehicleRegistrationNumber" value={driverForm.vehicleRegistrationNumber} onChange={onDriverChange} placeholder="Vehicle Registration Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="vehicleInsuranceNumber" value={driverForm.vehicleInsuranceNumber} onChange={onDriverChange} placeholder="Vehicle Insurance Number" className="w-full px-3 py-2 border rounded-md" required />
                    <select name="province" value={driverForm.province} onChange={onDriverProvinceChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select Province</option>
                      {provinceOptions.map((p) => (<option key={p} value={p}>{p}</option>))}
                    </select>
                    <select name="district" value={driverForm.district} onChange={onDriverDistrictChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select District</option>
                      {driverDistrictOptions.map((d) => (<option key={d} value={d}>{d}</option>))}
                    </select>
                    <select name="city" value={driverForm.city} onChange={onDriverChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select City</option>
                      {driverCityOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
                    </select>
                    <input name="postalCode" value={driverForm.postalCode} onChange={onDriverChange} placeholder="Postal Code" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="zipCode" value={driverForm.zipCode} onChange={onDriverChange} placeholder="Zip Code" className="w-full px-3 py-2 border rounded-md" required />
                  </div>
                  <textarea name="address" value={driverForm.address} onChange={onDriverChange} placeholder="Address" rows={3} className="w-full px-3 py-2 border rounded-md" required />
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Selfie Image *</label>
                      <input type="file" accept="image/*" onChange={onDriverFileChange("selfieImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Vehicle Number Plate Image *</label>
                      <input type="file" accept="image/*" onChange={onDriverFileChange("vehicleNumberPlateImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 disabled:opacity-70">
                    {loading ? "Creating account..." : "Create Driver Account"}
                  </button>
                </form>
              )}

              {role === "LAUNDRY" && (
                <form onSubmit={submitLaundry} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input type="email" name="email" value={laundryForm.email} onChange={onLaundryChange} placeholder="Business Login Email" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="email" name="ownerEmail" value={laundryForm.ownerEmail} onChange={onLaundryChange} placeholder="Owner Email" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="password" value={laundryForm.password} onChange={onLaundryChange} placeholder="Password" className="w-full px-3 py-2 border rounded-md" required />
                    <input type="password" name="confirmPassword" value={laundryForm.confirmPassword} onChange={onLaundryChange} placeholder="Confirm Password" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="laundryName" value={laundryForm.laundryName} onChange={onLaundryChange} placeholder="Laundry Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="businessRegistrationNumber" value={laundryForm.businessRegistrationNumber} onChange={onLaundryChange} placeholder="Business Registration Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="taxId" value={laundryForm.taxId} onChange={onLaundryChange} placeholder="Tax ID" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="ownerFirstName" value={laundryForm.ownerFirstName} onChange={onLaundryChange} placeholder="Owner First Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="ownerLastName" value={laundryForm.ownerLastName} onChange={onLaundryChange} placeholder="Owner Last Name" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="ownerContactNumber" value={laundryForm.ownerContactNumber} onChange={onLaundryChange} placeholder="Owner Contact Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="contactNumber" value={laundryForm.contactNumber} onChange={onLaundryChange} placeholder="Business Contact Number" className="w-full px-3 py-2 border rounded-md" required />
                    <input name="alternateContactNumber" value={laundryForm.alternateContactNumber} onChange={onLaundryChange} placeholder="Alternate Contact Number" className="w-full px-3 py-2 border rounded-md" />
                    <input name="website" value={laundryForm.website} onChange={onLaundryChange} placeholder="Website" className="w-full px-3 py-2 border rounded-md" />
                    <select name="province" value={laundryForm.province} onChange={onLaundryProvinceChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select Province</option>
                      {provinceOptions.map((province) => (
                        <option key={province} value={province}>{province}</option>
                      ))}
                    </select>
                    <select name="district" value={laundryForm.district} onChange={onLaundryDistrictChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select District</option>
                      {laundryDistrictOptions.map((district) => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                    <select name="city" value={laundryForm.city} onChange={onLaundryChange} className="w-full px-3 py-2 border rounded-md" required>
                      <option value="">Select City</option>
                      {laundryCityOptions.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    <input name="postalCode" value={laundryForm.postalCode} onChange={onLaundryChange} placeholder="Postal Code" className="w-full px-3 py-2 border rounded-md" required />
                  </div>
                  <textarea name="address" value={laundryForm.address} onChange={onLaundryChange} placeholder="Address" rows={2} className="w-full px-3 py-2 border rounded-md" required />
                  <textarea name="description" value={laundryForm.description} onChange={onLaundryChange} placeholder="Business Description" rows={3} className="w-full px-3 py-2 border rounded-md" required />

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Weekday Opening Time *</label>
                      <input type="time" name="weekdayOpeningHours" value={laundryForm.weekdayOpeningHours} onChange={onLaundryChange} className="w-full px-3 py-2 border rounded-md" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Weekday Closing Time *</label>
                      <input type="time" name="weekdayClosingHours" value={laundryForm.weekdayClosingHours} onChange={onLaundryChange} className="w-full px-3 py-2 border rounded-md" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Weekend Opening Time *</label>
                      <input type="time" name="weekendOpeningHours" value={laundryForm.weekendOpeningHours} onChange={onLaundryChange} className="w-full px-3 py-2 border rounded-md" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Weekend Closing Time *</label>
                      <input type="time" name="weekendClosingHours" value={laundryForm.weekendClosingHours} onChange={onLaundryChange} className="w-full px-3 py-2 border rounded-md" required />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Services Provided *</label>
                    <div className="grid md:grid-cols-2 gap-2">
                      {LAUNDRY_SERVICE_OPTIONS.map((service) => (
                        <label key={service} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={laundryForm.selectedServices.includes(service)}
                            onChange={() => onLaundryServiceToggle(service)}
                          />
                          <span>{service}</span>
                        </label>
                      ))}
                    </div>
                    <textarea
                      name="otherServices"
                      value={laundryForm.otherServices}
                      onChange={onLaundryChange}
                      placeholder="Other services (comma separated)"
                      rows={2}
                      className="w-full mt-3 px-3 py-2 border rounded-md"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Logo *</label>
                      <input type="file" accept="image/*" onChange={onLaundryFileChange("logo")} className="w-full px-3 py-2 border rounded-md text-sm" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Shop Image *</label>
                      <input type="file" accept="image/*" onChange={onLaundryFileChange("shopImage")} className="w-full px-3 py-2 border rounded-md text-sm" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Additional Image 1</label>
                      <input type="file" accept="image/*" onChange={onLaundryFileChange("additionalImage1")} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Additional Image 2</label>
                      <input type="file" accept="image/*" onChange={onLaundryFileChange("additionalImage2")} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 disabled:opacity-70">
                    {loading ? "Creating account..." : "Create Laundry Account"}
                  </button>
                </form>
              )}
            </div>
          )}

          {status && (
            <div className={`mt-5 text-sm ${status.success ? "text-green-700" : "text-red-700"}`}>
              <p className="font-semibold">{status.message}</p>
            </div>
          )}

          <p className="mt-6 text-sm text-center">
            Already have an account? <a href="/login" className="text-[#143F62] hover:underline">Login</a>
          </p>
        </div>
      </main>
    </>
  );
}
