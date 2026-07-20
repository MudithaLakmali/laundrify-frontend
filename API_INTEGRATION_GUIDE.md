# Laundrify API Integration Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install axios react-toastify
```

### 2. Configure Environment
Create `.env.local` in your project root:
```
NEXT_PUBLIC_API_BASE=http://localhost:8080
```

### 3. Import and Use Hooks
```typescript
import { useAuthApi, useOrderApi, useProfileApi } from "@/lib/hooks";
```

---

## API Endpoints Reference

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user.

**Request:**
```typescript
{
  email: string;
  password: string;
  name: string;
  role: "CUSTOMER" | "DRIVER" | "LAUNDRY" | "ADMIN";
}
```

**Response:**
```typescript
{
  token: string;
  refreshToken: string;
  userId: string;
  email: string;
  name: string;
  role: string;
  success: boolean;
  message: string;
}
```

**Usage Example:**
```typescript
const { signup, loading, error } = useAuthApi();

const handleSignup = async () => {
  try {
    const response = await signup({
      email: "user@example.com",
      password: "password123",
      name: "John Doe",
      role: "CUSTOMER"
    });
    // User is now logged in
  } catch (err) {
    console.error(err);
  }
};
```

---

#### POST `/api/auth/login`
Authenticate user and get tokens.

**Request:**
```typescript
{
  email: string;
  password: string;
}
```

**Response:** Same as signup

**Usage Example:**
```typescript
const { login, loading } = useAuthApi();

const handleLogin = async (email: string, password: string) => {
  try {
    await login({ email, password });
    router.push(`/${userRole.toLowerCase()}/dashboard`);
  } catch (err) {
    // Error is automatically shown in toast
  }
};
```

---

#### POST `/api/auth/complete-driver-registration`
Complete driver profile after signup.

**Request (multipart/form-data):**
```typescript
{
  userId: string;
  licenseNumber: string;
  vehicleType: string;
  vehiclePlate: string;
  phoneNumber: string;
  licenseDocument?: File;
  vehicleDocument?: File;
}
```

**Response:**
```typescript
{
  driverId: string;
  userId: string;
  licenseNumber: string;
  vehicleType: string;
  vehiclePlate: string;
  phoneNumber: string;
  rating: 0;
  totalDeliveries: 0;
  status: "AVAILABLE" | "BUSY" | "OFFLINE";
}
```

**Usage Example:**
```typescript
const { completeDriverRegistration } = useAuthApi();

const handleDriverRegistration = async (formData) => {
  try {
    const logoFile = document.getElementById('license-file') as HTMLInputElement;
    
    await completeDriverRegistration({
      userId: user.userId,
      licenseNumber: formData.licenseNumber,
      vehicleType: formData.vehicleType,
      vehiclePlate: formData.vehiclePlate,
      phoneNumber: formData.phoneNumber,
      licenseDocument: logoFile?.files?.[0],
      vehicleDocument: logoFile?.files?.[1]
    });
    
    router.push('/driver/dashboard');
  } catch (err) {
    console.error(err);
  }
};
```

---

#### POST `/api/auth/complete-laundry-registration`
Complete laundry profile after signup.

**Request (multipart/form-data):**
```typescript
{
  data: {
    userId: string;
    laundryName: string;
    address: string;
    phoneNumber: string;
    description?: string;
  };
  logo?: File;
  shopImage?: File;
}
```

**Response:**
```typescript
{
  laundryId: string;
  userId: string;
  laundryName: string;
  address: string;
  phoneNumber: string;
  description?: string;
  rating: 0;
  totalOrders: 0;
}
```

**Usage Example:**
```typescript
const { completeLaundryRegistration } = useAuthApi();

const handleLaundryRegistration = async (formData) => {
  try {
    const logoInput = document.getElementById('logo-file') as HTMLInputElement;
    const shopInput = document.getElementById('shop-file') as HTMLInputElement;
    
    await completeLaundryRegistration({
      userId: user.userId,
      laundryName: formData.laundryName,
      address: formData.address,
      phoneNumber: formData.phoneNumber,
      description: formData.description,
      logo: logoInput?.files?.[0],
      shopImage: shopInput?.files?.[0]
    });
    
    router.push('/laundry/dashboard');
  } catch (err) {
    console.error(err);
  }
};
```

---

### Order Endpoints

#### POST `/api/orders`
Create a new order.

**Request:**
```typescript
{
  laundryId: string;
  items: Array<{
    description: string;
    quantity: number;
    price: number;
  }>;
  notes?: string;
  deliveryAddress?: string;
}
```

**Response:**
```typescript
{
  orderId: string;
  customerId: string;
  laundryId: string;
  status: "PENDING";
  totalPrice: number;
  items: OrderItem[];
  createdAt: string;
  paymentStatus: "PENDING";
}
```

**Usage Example:**
```typescript
const { createOrder, loading } = useOrderApi();

const handlePlaceOrder = async () => {
  try {
    const order = await createOrder({
      laundryId: selectedLaundry.laundryId,
      items: [
        { description: "Shirts", quantity: 3, price: 15 },
        { description: "Pants", quantity: 2, price: 20 }
      ],
      notes: "Please handle with care",
      deliveryAddress: "123 Main St"
    });
    
    console.log("Order created:", order.orderId);
  } catch (err) {
    console.error(err);
  }
};
```

---

#### GET `/api/orders/{orderId}`
Get order details.

**Response:** Full Order object

**Usage Example:**
```typescript
const { getOrder } = useOrderApi();

useEffect(() => {
  const fetchOrder = async () => {
    try {
      const order = await getOrder(orderId);
      setOrderData(order);
    } catch (err) {
      console.error(err);
    }
  };
  
  fetchOrder();
}, [orderId]);
```

---

#### GET `/api/orders/customer/{customerId}`
Get all orders for a customer.

**Response:** Array of Order objects

**Usage Example:**
```typescript
const { getCustomerOrders } = useOrderApi();

useEffect(() => {
  const fetchOrders = async () => {
    try {
      const orders = await getCustomerOrders(user.userId);
      setOrders(orders);
    } catch (err) {
      console.error(err);
    }
  };
  
  fetchOrders();
}, [user.userId]);
```

---

#### PUT `/api/orders/{orderId}`
Update order status.

**Request:**
```typescript
{
  status: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
}
```

**Usage Example:**
```typescript
const { updateOrderStatus } = useOrderApi();

const handleAcceptOrder = async (orderId) => {
  try {
    await updateOrderStatus(orderId, "ACCEPTED");
  } catch (err) {
    console.error(err);
  }
};
```

---

#### POST `/api/orders/{orderId}/pay`
Initiate payment for an order.

**Request:**
```typescript
{
  amount: number;
}
```

**Response:**
```typescript
{
  paymentId: string;
  paymentUrl: string;
  status: string;
  orderId: string;
}
```

**Usage Example:**
```typescript
const { initiatePayment } = useOrderApi();

const handlePayment = async (orderId, amount) => {
  try {
    const paymentResponse = await initiatePayment({
      orderId,
      amount
    });
    
    // Redirect to payment URL
    window.open(paymentResponse.paymentUrl, '_blank');
  } catch (err) {
    console.error(err);
  }
};
```

---

### User Profile Endpoints

#### GET `/api/user/{userId}`
Get user profile information.

**Response:**
```typescript
{
  userId: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "DRIVER" | "LAUNDRY" | "ADMIN";
}
```

**Usage Example:**
```typescript
const { getUserProfile } = useProfileApi();

useEffect(() => {
  const fetchProfile = async () => {
    try {
      const profile = await getUserProfile(user.userId);
      setProfile(profile);
    } catch (err) {
      console.error(err);
    }
  };
  
  fetchProfile();
}, [user?.userId]);
```

---

#### GET `/api/driver/{userId}`
Get driver profile by user ID.

**Response:**
```typescript
{
  driverId: string;
  userId: string;
  licenseNumber: string;
  vehicleType: string;
  vehiclePlate: string;
  phoneNumber: string;
  rating: number;
  totalDeliveries: number;
  status: "AVAILABLE" | "BUSY" | "OFFLINE";
}
```

**Usage Example:**
```typescript
const { getDriverProfile } = useProfileApi();

useEffect(() => {
  const fetchDriverProfile = async () => {
    try {
      const profile = await getDriverProfile(user.userId);
      setDriverData(profile);
    } catch (err) {
      console.error(err);
    }
  };
  
  fetchDriverProfile();
}, [user?.userId]);
```

---

#### GET `/api/laundry`
Get all laundries.

**Response:** Array of LaundryProfile objects

**Usage Example:**
```typescript
const { getAllLaundries } = useProfileApi();

useEffect(() => {
  const fetchLaundries = async () => {
    try {
      const laundries = await getAllLaundries();
      setLaundries(laundries);
    } catch (err) {
      console.error(err);
    }
  };
  
  fetchLaundries();
}, []);
```

---

#### GET `/api/laundry/{laundryId}`
Get specific laundry profile.

**Response:** LaundryProfile object

---

#### PATCH `/api/driver/{driverId}/status`
Update driver status.

**Request:**
```typescript
{
  status: "AVAILABLE" | "BUSY" | "OFFLINE";
}
```

**Usage Example:**
```typescript
const { updateDriverStatus } = useProfileApi();

const toggleAvailability = async () => {
  try {
    await updateDriverStatus(driverId, newStatus);
  } catch (err) {
    console.error(err);
  }
};
```

---

## Error Handling

All hooks automatically handle errors and show toast notifications, but you can also catch and handle them:

```typescript
const { getOrder, error, loading } = useOrderApi();

try {
  await getOrder(orderId);
} catch (err) {
  if (err.response?.status === 404) {
    console.log("Order not found");
  } else if (err.response?.status === 401) {
    console.log("Unauthorized - redirect to login");
  }
}
```

---

## Token Management

Tokens are automatically managed:
- ✅ `token`: Stored in memory (React Context)
- ✅ `refreshToken`: Stored in localStorage
- ✅ Automatic token refresh on 401 responses
- ✅ Automatic redirect to login on token failure

No manual token handling needed in components!

---

## Type Definitions

All TypeScript types are exported from `@/lib/types`:

```typescript
import {
  User,
  Order,
  DriverProfile,
  LaundryProfile,
  CreateOrderRequest,
  PaymentResponse,
  AuthResponse,
  ApiError
} from "@/lib/types";
```

---

## Testing API Calls

### Using React DevTools
1. Install React DevTools extension
2. Go to Components tab → Find your component
3. Check hooks to see current state and data

### Using Network Tab
1. Open DevTools → Network tab
2. Filter by XHR/Fetch
3. Click requests to see request/response

### Using Console
```typescript
// Check current user
localStorage.getItem('laundrifyUser');

// Check token
localStorage.getItem('laundrifyToken');

// Clear all auth data
localStorage.clear();
```

---

## Best Practices

1. **Always check loading state** before rendering data
2. **Handle errors gracefully** - don't leave users without feedback
3. **Use dependency arrays** correctly in useEffect
4. **Avoid API calls in render** - use useEffect or event handlers
5. **Validate user input** before making API calls
6. **Cache data** when appropriate to reduce API calls
7. **Show optimistic updates** for better UX on mutations
