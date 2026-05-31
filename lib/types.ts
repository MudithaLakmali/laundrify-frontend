// Auth Types
export type UserRole = "CUSTOMER" | "DRIVER" | "LAUNDRY" | "ADMIN";

export interface User {
  id?: string;
  userId: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  enabled?: boolean;
  address?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  province?: string;
}

export interface AuthResponse {
  token: string | null;
  expiresIn?: number;
  refreshToken?: string | null;
  message: string;
  success: boolean;
  userId: string | null;
  email?: string | null;
  name?: string | null;
  role: UserRole | null;
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
  province: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Driver Types
export interface DriverRegistration {
  userId?: string;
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
  licenseNumber: string;
  licenseExpiryDate: string;
  vehicleType: string;
  vehicleModel: string;
  vehicleNumber: string;
  vehiclePlate?: string;
  selfieImage: File;
  vehicleNumberPlateImage: File;
  licenseDocument?: File;
  vehicleDocument?: File;
}

// Laundry Types
export interface LaundryRegistration {
  userId?: string;
  email: string;
  password: string;
  confirmPassword: string;
  laundryName: string;
  businessRegistrationNumber: string;
  taxId: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
  province: string;
  contactNumber: string;
  phoneNumber?: string;
  description: string;
  servicesOffered: string;
  openingHours: string;
  closingHours: string;
  logo: File;
  shopImage: File;
  additionalImage1?: File;
  additionalImage2?: File;
}

export interface LaundryProfile {
  id?: string;
  laundryId?: string;
  userId?: string;
  laundryName: string;
  address: string;
  city?: string;
  district?: string;
  province?: string;
  contactNumber?: string;
  phoneNumber?: string;
  description?: string;
  servicesOffered?: string;
  openingHours?: string;
  closingHours?: string;
  rating?: number;
  averageRating?: number;
  totalRatings?: number;
  logo?: string;
  logoPath?: string;
  shopImage?: string;
  shopImagePath?: string;
  additionalImagePaths?: string[];
  verified?: boolean;
  banned?: boolean;
  ownerFirstName?: string;
  ownerLastName?: string;
  ownerEmail?: string;
  businessRegistrationNumber?: string;
  taxId?: string;
  website?: string;
  alternateContactNumber?: string;
}

// Order Types
export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "DRIVER_ASSIGNED"
  | "PICKED_UP"
  | "DELIVERED"
  | "REVIEWED"
  | "SERVICE_COMPLETED"
  | "RECEIPT_UPLOADED"
  | "READY_FOR_DELIVERY"
  | "DELIVERY_ASSIGNED"
  | "DELIVERED_TO_CUSTOMER"
  | "COMPLETED"
  | "CANCELLED";

export interface Order {
  orderId: string;
  customerId: string;
  laundryId: string;
  driverId?: string;
  status: OrderStatus;
  totalPrice?: number;
  estimatedCost?: number;
  items: OrderItem[];
  createdAt?: string;
  estimatedDelivery?: string;
  notes?: string;
  paymentStatus?: "PENDING" | "COMPLETED" | "FAILED" | "PAID" | "PARTIAL" | "RECEIPT_UPLOADED";

  // Pickup location
  pickupAddress?: string;
  pickupCity?: string;
  pickupDistrict?: string;

  // Denormalized info
  customerName?: string;
  customerPhone?: string;
  laundryName?: string;
  laundryAddress?: string;
  driverName?: string;

  // Review fields (set by laundry)
  weight?: number;
  laundryPrice?: number;
  deliveryFee?: number;
  reviewNotes?: string;

  // Extended payment & return delivery lifecycle fields
  bankReceiptName?: string;
  paymentNotes?: string;
  receiptImagePath?: string;

  // Customer review & rating fields
  laundryRating?: number;
  laundryReview?: string;
  reviewImagePath?: string;

  // Driver review & rating fields
  driverRating?: number;
  driverReview?: string;

  serviceType?: string;
}

export interface OrderItem {
  itemId?: string;
  description?: string;
  service?: string;
  quantity: number;
  price?: number;
  notes?: string;
}

export interface CreateOrderRequest {
  userId: string;
  laundryId: string;
  items: OrderItem[];
  pickupAddress: string;
  pickupCity?: string;
  pickupDistrict?: string;
  pickupDate: string;
  serviceType?: string;
  paymentMethod: "CASH" | "ONLINE";
}

export interface OrderReviewRequest {
  weight: number;
  laundryPrice: number;
  deliveryFee: number;
  reviewNotes?: string;
}

// Payment Types
export interface PaymentInitiation {
  orderId: string;
  amount: number;
  method: "ONLINE" | "CASH";
  currency: string;
}

export interface PaymentResponse {
  paymentId?: string;
  paymentUrl?: string;
  redirectUrl?: string;
  providerToken?: string;
  status?: string;
  orderId?: string;
}

// Driver Profile Types
export interface DriverProfile {
  id?: string;
  driverId?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  licenseNumber: string;
  vehicleType: string;
  vehicleModel?: string;
  vehiclePlate?: string;
  vehicleNumber?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  district?: string;
  province?: string;
  rating?: number;
  averageRating?: number;
  totalDeliveries?: number;
  status?: "AVAILABLE" | "BUSY" | "OFFLINE";
  licenseImagePath?: string;
  vehicleImagePath?: string;
  profileImagePath?: string;
  verified?: boolean;
  banned?: boolean;
  licenseExpiryDate?: string;
  vehicleRegistrationNumber?: string;
  vehicleInsuranceNumber?: string;
  email?: string;
}

// API Error Response
export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>;
}

// Generic API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
}

// Admin Specific Types
export interface LaundryRating {
  id: string;
  laundryId: string;
  userId: string;
  customerName: string;
  rating: number;
  review?: string;
  images?: string[];
  createdAt: number;
}

export interface DriverRating {
  id: string;
  driverId: string;
  userId: string;
  customerName: string;
  rating: number;
  review?: string;
  images?: string[];
  createdAt: number;
}

export interface AdminModerationLaundry {
  laundry: LaundryProfile;
  averageRating: number;
  totalRatings: number;
  reviews: LaundryRating[];
}

export interface AdminModerationDriver {
  driver: DriverProfile;
  averageRating: number;
  totalRatings: number;
  reviews: DriverRating[];
}

export interface AdminRegistrationsResponse {
  success: boolean;
  laundries: LaundryProfile[];
  drivers: DriverProfile[];
}
