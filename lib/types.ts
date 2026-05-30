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
  rating?: number;
  averageRating?: number;
  totalRatings?: number;
  logo?: string;
  shopImage?: string;
}

// Order Types
export interface Order {
  orderId: string;
  customerId: string;
  laundryId: string;
  driverId?: string;
  status: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  totalPrice?: number;
  estimatedCost?: number;
  items: OrderItem[];
  createdAt?: string;
  estimatedDelivery?: string;
  notes?: string;
  paymentStatus?: "PENDING" | "COMPLETED" | "FAILED";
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
  pickupDate: string;
  paymentMethod: "CASH" | "ONLINE";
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
  licenseNumber: string;
  vehicleType: string;
  vehicleModel?: string;
  vehiclePlate?: string;
  vehicleNumber?: string;
  phoneNumber?: string;
  city?: string;
  district?: string;
  province?: string;
  rating?: number;
  averageRating?: number;
  totalDeliveries?: number;
  status?: "AVAILABLE" | "BUSY" | "OFFLINE";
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
