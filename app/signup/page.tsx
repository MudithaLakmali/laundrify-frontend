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
import {
  User,
  Truck,
  Building,
  Mail,
  Lock,
  Phone,
  MapPin,
  FileText,
  Clock,
  ArrowLeft,
  ArrowRight,
  Upload,
  Globe,
  Briefcase,
  CheckCircle,
  Eye,
  Activity,
  Plus
} from "lucide-react";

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
  "Express Wash",
  "Stain Removal",
  "Fabric Conditioning",
];

export default function Signup() {
  const [role, setRole] = useState<SignupRole>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [status, setStatus] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login, isAuthenticated, user, isHydrated } = useAuth();

  // Form State
  const [customerForm, setCustomerForm] = useState<CustomerForm>(initialCustomerForm);
  const [driverForm, setDriverForm] = useState<DriverForm>(initialDriverForm);
  const [laundryForm, setLaundryForm] = useState<LaundryForm>(initialLaundryForm);

  // File Previews
  const [previews, setPreviews] = useState<Record<string, string>>({});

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

  const maxSteps = useMemo(() => {
    if (role === "CUSTOMER") return 2;
    if (role === "DRIVER") return 3;
    if (role === "LAUNDRY") return 4;
    return 1;
  }, [role]);

  // Stepper Header helper
  const getStepTitle = (stepNum: number) => {
    if (role === "CUSTOMER") {
      if (stepNum === 1) return "Account Details";
      return "Location details";
    }
    if (role === "DRIVER") {
      if (stepNum === 1) return "Personal details";
      if (stepNum === 2) return "Credentials & Location";
      return "Vehicle & Media";
    }
    if (role === "LAUNDRY") {
      if (stepNum === 1) return "Business Credentials";
      if (stepNum === 2) return "Owner & Business Details";
      if (stepNum === 3) return "Location & Hours";
      return "Services & Uploads";
    }
    return "";
  };

  // Form handling functions
  const onCustomerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCustomerForm((prev) => ({ ...prev, [name]: value }));
  };

  const onCustomerProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCustomerForm((prev) => ({
      ...prev,
      province: e.target.value,
      district: "",
      city: "",
    }));
  };

  const onCustomerDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCustomerForm((prev) => ({
      ...prev,
      district: e.target.value,
      city: "",
    }));
  };

  const onDriverChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setDriverForm((prev) => ({ ...prev, [name]: value }));
  };

  const onDriverProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDriverForm((prev) => ({
      ...prev,
      province: e.target.value,
      district: "",
      city: "",
    }));
  };

  const onDriverDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDriverForm((prev) => ({
      ...prev,
      district: e.target.value,
      city: "",
    }));
  };

  const onDriverFileChange = (field: "selfieImage" | "vehicleNumberPlateImage") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setDriverForm((prev) => ({ ...prev, [field]: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    } else {
      setPreviews((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const onLaundryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLaundryForm((prev) => ({ ...prev, [name]: value }));
  };

  const onLaundryProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLaundryForm((prev) => ({
      ...prev,
      province: e.target.value,
      district: "",
      city: "",
    }));
  };

  const onLaundryDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLaundryForm((prev) => ({
      ...prev,
      district: e.target.value,
      city: "",
    }));
  };

  const onLaundryServiceToggle = (service: string) => {
    setLaundryForm((prev) => {
      const selectedServices = prev.selectedServices.includes(service)
        ? prev.selectedServices.filter((s) => s !== service)
        : [...prev.selectedServices, service];
      return { ...prev, selectedServices };
    });
  };

  const onLaundryFileChange = (field: "logo" | "shopImage" | "additionalImage1" | "additionalImage2") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLaundryForm((prev) => ({ ...prev, [field]: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    } else {
      setPreviews((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Auth Redirection Wizard Success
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

  // Submit methods
  const submitCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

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
      setLoading(false);
      return;
    }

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
        message: error instanceof Error ? error.message : "Unexpected registration error",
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
    setLoading(true);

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
      setLoading(false);
      return;
    }

    if (!driverForm.selfieImage || !driverForm.vehicleNumberPlateImage) {
      setStatus({
        success: false,
        message: "All required images must be provided",
        token: null,
        refreshToken: null,
        userId: null,
        email: null,
        name: null,
        role: null,
      });
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append(
        "data",
        new Blob(
          [
            JSON.stringify({
              firstName: driverForm.firstName,
              lastName: driverForm.lastName,
              email: driverForm.email,
              password: driverForm.password,
              confirmPassword: driverForm.confirmPassword,
              phoneNumber: driverForm.phoneNumber,
              address: driverForm.address,
              city: driverForm.city,
              district: driverForm.district,
              postalCode: driverForm.postalCode,
              province: driverForm.province,
              licenseNumber: driverForm.licenseNumber,
              licenseExpiryDate: driverForm.licenseExpiryDate,
              vehicleType: driverForm.vehicleType,
              vehicleModel: driverForm.vehicleModel,
              vehicleNumber: driverForm.vehicleNumber,
              vehicleRegistrationNumber: driverForm.vehicleRegistrationNumber,
              vehicleInsuranceNumber: driverForm.vehicleInsuranceNumber,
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
        message: error instanceof Error ? error.message : "Unexpected registration error",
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
    setLoading(true);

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
      setLoading(false);
      return;
    }

    if (!laundryForm.logo || !laundryForm.shopImage) {
      setStatus({
        success: false,
        message: "Logo and Shop Image are required",
        token: null,
        refreshToken: null,
        userId: null,
        email: null,
        name: null,
        role: null,
      });
      setLoading(false);
      return;
    }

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
              servicesOffered: laundryForm.selectedServices.join(", ") + (laundryForm.otherServices ? ", " + laundryForm.otherServices : ""),
              openingHours: laundryForm.weekdayOpeningHours + " - " + laundryForm.weekdayClosingHours,
              closingHours: laundryForm.weekendOpeningHours + " - " + laundryForm.weekendClosingHours,
              ownerFirstName: laundryForm.ownerFirstName,
              ownerLastName: laundryForm.ownerLastName,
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
        message: error instanceof Error ? error.message : "Unexpected registration error",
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

  const provinceOptions = Object.keys(DISTRICTS_BY_PROVINCE);

  // Dynamic dropdown mappings
  const customerDistrictOptions = customerForm.province ? DISTRICTS_BY_PROVINCE[customerForm.province] || [] : [];
  const customerCityOptions = customerForm.district ? CITIES_BY_DISTRICT[customerForm.district] || [] : [];

  const driverDistrictOptions = driverForm.province ? DISTRICTS_BY_PROVINCE[driverForm.province] || [] : [];
  const driverCityOptions = driverForm.district ? CITIES_BY_DISTRICT[driverForm.district] || [] : [];

  const laundryDistrictOptions = laundryForm.province ? DISTRICTS_BY_PROVINCE[laundryForm.province] || [] : [];
  const laundryCityOptions = laundryForm.district ? CITIES_BY_DISTRICT[laundryForm.district] || [] : [];

  // Wizard Navigation triggers
  const validateStep = () => {
    // Basic validations to enable/disable Next button
    if (role === "CUSTOMER") {
      if (currentStep === 1) {
        return (
          customerForm.firstName &&
          customerForm.lastName &&
          customerForm.email &&
          customerForm.password &&
          customerForm.password === customerForm.confirmPassword &&
          customerForm.phoneNumber
        );
      }
    }
    if (role === "DRIVER") {
      if (currentStep === 1) {
        return (
          driverForm.firstName &&
          driverForm.lastName &&
          driverForm.email &&
          driverForm.password &&
          driverForm.password === driverForm.confirmPassword &&
          driverForm.phoneNumber
        );
      }
      if (currentStep === 2) {
        return (
          driverForm.licenseNumber &&
          driverForm.licenseExpiryDate &&
          driverForm.province &&
          driverForm.district &&
          driverForm.city &&
          driverForm.address
        );
      }
    }
    if (role === "LAUNDRY") {
      if (currentStep === 1) {
        return (
          laundryForm.email &&
          laundryForm.ownerEmail &&
          laundryForm.password &&
          laundryForm.password === laundryForm.confirmPassword &&
          laundryForm.laundryName
        );
      }
      if (currentStep === 2) {
        return (
          laundryForm.businessRegistrationNumber &&
          laundryForm.ownerFirstName &&
          laundryForm.ownerLastName &&
          laundryForm.ownerContactNumber &&
          laundryForm.contactNumber
        );
      }
      if (currentStep === 3) {
        return (
          laundryForm.province &&
          laundryForm.district &&
          laundryForm.city &&
          laundryForm.address &&
          laundryForm.description &&
          laundryForm.weekdayOpeningHours &&
          laundryForm.weekdayClosingHours &&
          laundryForm.weekendOpeningHours &&
          laundryForm.weekendClosingHours
        );
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, maxSteps));
    } else {
      alert("Please fill in all required fields correctly to proceed.");
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50/50 text-[#102D1F] py-24 px-4 flex items-center justify-center">
        <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-10 transition-all duration-300">
          
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-[#104a5f] font-[Changa_One]">Join Laundryfy</h1>
            <p className="text-slate-500 text-sm mt-1">
              {!role 
                ? "Select your role to start registration" 
                : `${roleTitle} • Step ${currentStep} of ${maxSteps}`}
            </p>
          </div>

          {/* Stepper Progress Bar */}
          {role && (
            <div className="mb-8">
              <div className="flex justify-between items-center relative mb-2">
                {/* Stepper connector line */}
                <div className="absolute left-0 right-0 h-0.5 bg-slate-200 top-1/2 -translate-y-1/2 z-0" />
                <div 
                  className="absolute left-0 h-0.5 bg-[#104a5f] top-1/2 -translate-y-1/2 z-0 transition-all duration-300" 
                  style={{ width: `${((currentStep - 1) / (maxSteps - 1)) * 100}%` }}
                />

                {Array.from({ length: maxSteps }).map((_, idx) => {
                  const stepNum = idx + 1;
                  const isActive = currentStep === stepNum;
                  const isCompleted = currentStep > stepNum;
                  return (
                    <div key={stepNum} className="z-10 flex flex-col items-center">
                      <div 
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition-all duration-300 ${
                          isCompleted 
                            ? "bg-[#104a5f] text-white" 
                            : isActive 
                              ? "bg-amber-500 text-white scale-110 ring-4 ring-amber-100" 
                              : "bg-white border-2 border-slate-200 text-slate-400"
                        }`}
                      >
                        {isCompleted ? <CheckCircle className="w-5 h-5" /> : stepNum}
                      </div>
                      <span className={`text-[10px] font-semibold mt-1 bg-white px-1 absolute -bottom-6 whitespace-nowrap hidden sm:block ${
                        isActive ? "text-amber-600 font-bold" : "text-slate-400"
                      }`}>
                        {getStepTitle(stepNum)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="h-6" /> {/* Spacer for step titles */}
            </div>
          )}

          {/* STEP 0: ROLE SELECTION */}
          {!role && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-5">
                {/* Customer Role */}
                <button
                  onClick={() => { setRole("CUSTOMER"); setCurrentStep(1); }}
                  className="p-6 rounded-3xl border border-slate-100 hover:border-amber-200 bg-white hover:bg-amber-50/10 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-48 group hover:scale-[1.02]"
                >
                  <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl group-hover:bg-amber-100 transition-colors">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-lg group-hover:text-amber-600 transition-colors">Customer</h3>
                    <p className="text-slate-400 text-xs mt-1">Book pickups, track orders, and pay online effortlessly.</p>
                  </div>
                </button>

                {/* Driver Role */}
                <button
                  onClick={() => { setRole("DRIVER"); setCurrentStep(1); }}
                  className="p-6 rounded-3xl border border-slate-100 hover:border-indigo-200 bg-white hover:bg-indigo-50/10 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-48 group hover:scale-[1.02]"
                >
                  <div className="p-3 bg-indigo-50 text-indigo-500 rounded-2xl group-hover:bg-indigo-100 transition-colors">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">Driver</h3>
                    <p className="text-slate-400 text-xs mt-1">Collect laundry, deliver parcels, and earn on your schedule.</p>
                  </div>
                </button>

                {/* Laundry Role */}
                <button
                  onClick={() => { setRole("LAUNDRY"); setCurrentStep(1); }}
                  className="p-6 rounded-3xl border border-slate-100 hover:border-emerald-200 bg-white hover:bg-emerald-50/10 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-48 group hover:scale-[1.02]"
                >
                  <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl group-hover:bg-emerald-100 transition-colors">
                    <Building className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-lg group-hover:text-emerald-600 transition-colors">Laundry Shop</h3>
                    <p className="text-slate-400 text-xs mt-1">Manage processing, set pricing, and scale your business operations.</p>
                  </div>
                </button>
              </div>

              <div className="text-center pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  Already have an account? <a href="/login" className="text-[#104a5f] font-bold hover:underline">Login here</a>
                </p>
              </div>
            </div>
          )}

          {/* STEPPED FORMS */}
          {role && (
            <div className="transition-all duration-300">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                <h2 className="text-xl font-extrabold text-[#104a5f]">{roleTitle}</h2>
                <button
                  type="button"
                  onClick={() => { setRole(null); setPreviews({}); }}
                  className="text-xs text-slate-500 hover:text-red-500 font-semibold flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg transition-all"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Change Role
                </button>
              </div>

              {/* ROLE: CUSTOMER FORM */}
              {role === "CUSTOMER" && (
                <form onSubmit={submitCustomer} className="space-y-6">
                  {currentStep === 1 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 1: Account Information</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="firstName" value={customerForm.firstName} onChange={onCustomerChange} placeholder="First Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="lastName" value={customerForm.lastName} onChange={onCustomerChange} placeholder="Last Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input type="email" name="email" value={customerForm.email} onChange={onCustomerChange} placeholder="Email Address *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input type="tel" name="phoneNumber" value={customerForm.phoneNumber} onChange={onCustomerChange} placeholder="Phone Number *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="password" value={customerForm.password} onChange={onCustomerChange} placeholder="Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="confirmPassword" value={customerForm.confirmPassword} onChange={onCustomerChange} placeholder="Confirm Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 2: Location Details</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="province" value={customerForm.province} onChange={onCustomerProvinceChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select Province *</option>
                            {provinceOptions.map((p) => (<option key={p} value={p}>{p}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="district" value={customerForm.district} onChange={onCustomerDistrictChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select District *</option>
                            {customerDistrictOptions.map((d) => (<option key={d} value={d}>{d}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="city" value={customerForm.city} onChange={onCustomerChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select City *</option>
                            {customerCityOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
                          </select>
                        </div>
                        <input name="postalCode" value={customerForm.postalCode} onChange={onCustomerChange} placeholder="Postal Code *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                      </div>
                      <textarea name="address" value={customerForm.address} onChange={onCustomerChange} placeholder="Full Home / Delivery Address *" rows={3} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                    </div>
                  )}

                  {/* Wizard Buttons */}
                  <div className="flex justify-between pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                      className="px-5 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>

                    {currentStep < maxSteps ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-5 py-2 text-sm font-semibold text-white bg-[#104a5f] rounded-xl hover:opacity-95 transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        Next <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-70 flex items-center gap-1.5 shadow-sm"
                      >
                        {loading ? "Creating account..." : "Register Now"}
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* ROLE: DRIVER FORM */}
              {role === "DRIVER" && (
                <form onSubmit={submitDriver} className="space-y-6">
                  {currentStep === 1 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 1: Driver Account Details</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="firstName" value={driverForm.firstName} onChange={onDriverChange} placeholder="First Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="lastName" value={driverForm.lastName} onChange={onDriverChange} placeholder="Last Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input type="email" name="email" value={driverForm.email} onChange={onDriverChange} placeholder="Email Address *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input type="tel" name="phoneNumber" value={driverForm.phoneNumber} onChange={onDriverChange} placeholder="Phone Number *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="password" value={driverForm.password} onChange={onDriverChange} placeholder="Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="confirmPassword" value={driverForm.confirmPassword} onChange={onDriverChange} placeholder="Confirm Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 2: Driving Credentials & Location</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <FileText className="w-4 h-4" />
                          </span>
                          <input name="licenseNumber" value={driverForm.licenseNumber} onChange={onDriverChange} placeholder="Driver License Number *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative flex items-center">
                          <span className="text-[10px] text-slate-400 absolute left-3 top-0">License Expiry Date *</span>
                          <input type="date" name="licenseExpiryDate" value={driverForm.licenseExpiryDate} onChange={onDriverChange} className="w-full px-3 pt-4 pb-1.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="province" value={driverForm.province} onChange={onDriverProvinceChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select Province *</option>
                            {provinceOptions.map((p) => (<option key={p} value={p}>{p}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="district" value={driverForm.district} onChange={onDriverDistrictChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select District *</option>
                            {driverDistrictOptions.map((d) => (<option key={d} value={d}>{d}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="city" value={driverForm.city} onChange={onDriverChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select City *</option>
                            {driverCityOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
                          </select>
                        </div>
                        <input name="postalCode" value={driverForm.postalCode} onChange={onDriverChange} placeholder="Postal Code" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                      </div>
                      <textarea name="address" value={driverForm.address} onChange={onDriverChange} placeholder="Address *" rows={2} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 3: Vehicle Specs & Document Uploads</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <select name="vehicleType" value={driverForm.vehicleType} onChange={onDriverChange} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required>
                          <option value="">Select Vehicle Type *</option>
                          <option value="bike">Bike / Motorcycle</option>
                          <option value="car">Car</option>
                          <option value="van">Van</option>
                          <option value="truck">Truck</option>
                        </select>
                        <input name="vehicleModel" value={driverForm.vehicleModel} onChange={onDriverChange} placeholder="Vehicle Model (e.g. Toyota Aqua) *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        <input name="vehicleNumber" value={driverForm.vehicleNumber} onChange={onDriverChange} placeholder="Vehicle License Plate Number *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        <input name="vehicleRegistrationNumber" value={driverForm.vehicleRegistrationNumber} onChange={onDriverChange} placeholder="Vehicle Registration Number *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        <input name="vehicleInsuranceNumber" value={driverForm.vehicleInsuranceNumber} onChange={onDriverChange} placeholder="Vehicle Insurance Certificate Number *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        <input name="zipCode" value={driverForm.zipCode} onChange={onDriverChange} placeholder="Zip Code" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                      </div>

                      {/* File uploads with previews */}
                      <div className="grid md:grid-cols-2 gap-6 pt-2">
                        {/* Selfie Image */}
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-slate-500 uppercase">Selfie Image (Profile Avatar) *</label>
                          <div className="relative h-28 border-2 border-dashed border-slate-200 rounded-2xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-3 cursor-pointer overflow-hidden group">
                            {previews.selfieImage ? (
                              <img src={previews.selfieImage} alt="Selfie Preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[10px] text-slate-400 block font-medium">Click to select selfie</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onDriverFileChange("selfieImage")} className="absolute inset-0 opacity-0 cursor-pointer" required />
                          </div>
                        </div>

                        {/* Vehicle Number Plate */}
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-slate-500 uppercase">Vehicle Plate Image *</label>
                          <div className="relative h-28 border-2 border-dashed border-slate-200 rounded-2xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-3 cursor-pointer overflow-hidden group">
                            {previews.vehicleNumberPlateImage ? (
                              <img src={previews.vehicleNumberPlateImage} alt="Plate Preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[10px] text-slate-400 block font-medium">Click to select plate photo</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onDriverFileChange("vehicleNumberPlateImage")} className="absolute inset-0 opacity-0 cursor-pointer" required />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Wizard Buttons */}
                  <div className="flex justify-between pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                      className="px-5 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>

                    {currentStep < maxSteps ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-5 py-2 text-sm font-semibold text-white bg-[#104a5f] rounded-xl hover:opacity-95 transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        Next <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-70 flex items-center gap-1.5 shadow-sm"
                      >
                        {loading ? "Creating account..." : "Register Now"}
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* ROLE: LAUNDRY FORM */}
              {role === "LAUNDRY" && (
                <form onSubmit={submitLaundry} className="space-y-6">
                  {currentStep === 1 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 1: Business Credentials</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Building className="w-4 h-4" />
                          </span>
                          <input name="laundryName" value={laundryForm.laundryName} onChange={onLaundryChange} placeholder="Laundry Shop Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input type="email" name="email" value={laundryForm.email} onChange={onLaundryChange} placeholder="Business Login Email *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input type="email" name="ownerEmail" value={laundryForm.ownerEmail} onChange={onLaundryChange} placeholder="Owner Contact Email *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="password" value={laundryForm.password} onChange={onLaundryChange} placeholder="Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input type="password" name="confirmPassword" value={laundryForm.confirmPassword} onChange={onLaundryChange} placeholder="Confirm Password *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 2: Business Identifiers & Contact</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <FileText className="w-4 h-4" />
                          </span>
                          <input name="businessRegistrationNumber" value={laundryForm.businessRegistrationNumber} onChange={onLaundryChange} placeholder="Business Registration Number (BRN) *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <FileText className="w-4 h-4" />
                          </span>
                          <input name="taxId" value={laundryForm.taxId} onChange={onLaundryChange} placeholder="Tax / VAT ID (Optional)" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="ownerFirstName" value={laundryForm.ownerFirstName} onChange={onLaundryChange} placeholder="Owner First Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input name="ownerLastName" value={laundryForm.ownerLastName} onChange={onLaundryChange} placeholder="Owner Last Name *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input name="ownerContactNumber" value={laundryForm.ownerContactNumber} onChange={onLaundryChange} placeholder="Owner Mobile Number *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input name="contactNumber" value={laundryForm.contactNumber} onChange={onLaundryChange} placeholder="Business Telephone Number *" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input name="alternateContactNumber" value={laundryForm.alternateContactNumber} onChange={onLaundryChange} placeholder="Alternate Contact Phone" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Globe className="w-4 h-4" />
                          </span>
                          <input name="website" value={laundryForm.website} onChange={onLaundryChange} placeholder="Website URL (e.g. www.laundry.com)" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 3: Location Details & Operating Hours</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="province" value={laundryForm.province} onChange={onLaundryProvinceChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select Province *</option>
                            {provinceOptions.map((p) => (<option key={p} value={p}>{p}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="district" value={laundryForm.district} onChange={onLaundryDistrictChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select District *</option>
                            {laundryDistrictOptions.map((d) => (<option key={d} value={d}>{d}</option>))}
                          </select>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <select name="city" value={laundryForm.city} onChange={onLaundryChange} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50 appearance-none" required>
                            <option value="">Select City *</option>
                            {laundryCityOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
                          </select>
                        </div>
                        <input name="postalCode" value={laundryForm.postalCode} onChange={onLaundryChange} placeholder="Postal Code *" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                      </div>
                      <textarea name="address" value={laundryForm.address} onChange={onLaundryChange} placeholder="Full Shop Business Address *" rows={2} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />
                      
                      <textarea name="description" value={laundryForm.description} onChange={onLaundryChange} placeholder="Describe your laundry shop services (description) *" rows={2} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-sm bg-slate-50/50" required />

                      {/* Hours */}
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Store Hours</span>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="relative">
                            <span className="text-[9px] text-slate-400 absolute left-2 top-0">Weekday Open *</span>
                            <input type="time" name="weekdayOpeningHours" value={laundryForm.weekdayOpeningHours} onChange={onLaundryChange} className="w-full px-2 pt-3 pb-1 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-slate-50/50" required />
                          </div>
                          <div className="relative">
                            <span className="text-[9px] text-slate-400 absolute left-2 top-0">Weekday Close *</span>
                            <input type="time" name="weekdayClosingHours" value={laundryForm.weekdayClosingHours} onChange={onLaundryChange} className="w-full px-2 pt-3 pb-1 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-slate-50/50" required />
                          </div>
                          <div className="relative">
                            <span className="text-[9px] text-slate-400 absolute left-2 top-0">Weekend Open *</span>
                            <input type="time" name="weekendOpeningHours" value={laundryForm.weekendOpeningHours} onChange={onLaundryChange} className="w-full px-2 pt-3 pb-1 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-slate-50/50" required />
                          </div>
                          <div className="relative">
                            <span className="text-[9px] text-slate-400 absolute left-2 top-0">Weekend Close *</span>
                            <input type="time" name="weekendClosingHours" value={laundryForm.weekendClosingHours} onChange={onLaundryChange} className="w-full px-2 pt-3 pb-1 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-slate-50/50" required />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-4 animate-fade-in animate-fade-in-long">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Step 4: Services Provided & Uploads</h3>
                      
                      {/* Services */}
                      <div className="bg-slate-50/40 border border-slate-100 p-4 rounded-2xl">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Check Services You Offer *</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {LAUNDRY_SERVICE_OPTIONS.map((service) => (
                            <label key={service} className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={laundryForm.selectedServices.includes(service)}
                                onChange={() => onLaundryServiceToggle(service)}
                                className="w-3.5 h-3.5 text-[#104a5f] border-slate-300 rounded focus:ring-[#104a5f]"
                              />
                              <span>{service}</span>
                            </label>
                          ))}
                        </div>
                        <input
                          name="otherServices"
                          value={laundryForm.otherServices}
                          onChange={onLaundryChange}
                          placeholder="Other services (comma separated: Dry wash, Wool cleaning)"
                          className="w-full mt-3 px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#104a5f] text-xs bg-white"
                        />
                      </div>

                      {/* File uploads */}
                      <div className="grid grid-cols-2 gap-4">
                        {/* Logo */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Brand Logo *</label>
                          <div className="relative h-20 border border-dashed border-slate-200 rounded-xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group">
                            {previews.logo ? (
                              <img src={previews.logo} alt="Logo Preview" className="max-h-full max-w-full object-contain rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-4 h-4 text-slate-400 mx-auto mb-0.5 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[9px] text-slate-400 block font-medium">Click logo</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onLaundryFileChange("logo")} className="absolute inset-0 opacity-0 cursor-pointer" required />
                          </div>
                        </div>

                        {/* Shop Image */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Shop Image *</label>
                          <div className="relative h-20 border border-dashed border-slate-200 rounded-xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group">
                            {previews.shopImage ? (
                              <img src={previews.shopImage} alt="Shop Preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-4 h-4 text-slate-400 mx-auto mb-0.5 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[9px] text-slate-400 block font-medium">Click shop image</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onLaundryFileChange("shopImage")} className="absolute inset-0 opacity-0 cursor-pointer" required />
                          </div>
                        </div>

                        {/* Additional Image 1 */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Additional Image 1</label>
                          <div className="relative h-20 border border-dashed border-slate-200 rounded-xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group">
                            {previews.additionalImage1 ? (
                              <img src={previews.additionalImage1} alt="Additional 1 Preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-4 h-4 text-slate-400 mx-auto mb-0.5 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[9px] text-slate-400 block font-medium">Click additional photo</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onLaundryFileChange("additionalImage1")} className="absolute inset-0 opacity-0 cursor-pointer" />
                          </div>
                        </div>

                        {/* Additional Image 2 */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Additional Image 2</label>
                          <div className="relative h-20 border border-dashed border-slate-200 rounded-xl hover:border-[#104a5f] transition-all bg-slate-50/40 flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group">
                            {previews.additionalImage2 ? (
                              <img src={previews.additionalImage2} alt="Additional 2 Preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-4 h-4 text-slate-400 mx-auto mb-0.5 group-hover:text-[#104a5f] transition-colors" />
                                <span className="text-[9px] text-slate-400 block font-medium">Click additional photo</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" onChange={onLaundryFileChange("additionalImage2")} className="absolute inset-0 opacity-0 cursor-pointer" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Wizard Buttons */}
                  <div className="flex justify-between pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                      className="px-5 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>

                    {currentStep < maxSteps ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-5 py-2 text-sm font-semibold text-white bg-[#104a5f] rounded-xl hover:opacity-95 transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        Next <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-70 flex items-center gap-1.5 shadow-sm"
                      >
                        {loading ? "Creating account..." : "Register Now"}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Validation Fail Alerts */}
          {status && (
            <div className={`mt-6 p-4 rounded-xl border text-xs font-semibold flex items-start gap-2.5 animate-fade-in ${
              status.success 
                ? "bg-green-50 border-green-200 text-green-700" 
                : "bg-red-50 border-red-200 text-red-700"
            }`}>
              {status.success ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <ShieldAlert className="w-4 h-4 flex-shrink-0" />}
              <div>
                <p className="font-bold">{status.message}</p>
              </div>
            </div>
          )}

          {/* Bottom redirection Link */}
          {!role && (
            <div className="h-0" /> // No duplicate login link when step forms are active
          )}
          {role && (
            <p className="mt-8 text-xs text-center text-slate-400">
              Already have an account? <a href="/login" className="text-[#104a5f] font-bold hover:underline">Login instead</a>
            </p>
          )}

        </div>
      </main>
    </>
  );
}

// Inline fallback for layout rendering
function ShieldAlert(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
