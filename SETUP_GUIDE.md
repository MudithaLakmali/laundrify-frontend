# Laundrify Frontend - API Integration Setup Guide

## Overview

This guide walks you through setting up and using the API integration layer for the Laundrify frontend. The setup includes a centralized HTTP client, authentication management, and reusable hooks for all API operations.

## ✅ What's Been Set Up

### 1. **Centralized API Client** (`lib/api.ts`)
- Axios instance with automatic token handling
- Request & response interceptors
- Automatic token refresh on 401 errors
- Error handling with user-friendly messages

### 2. **Custom Hooks** (`lib/hooks/`)
- `useAuthApi`: Login, signup, registration
- `useOrderApi`: Create, fetch, update orders
- `useProfileApi`: User and laundry information
- `useApiCall`: Generic hook for custom API calls
- All hooks include automatic error toasting

### 3. **Type Safety** (`lib/types.ts`)
- TypeScript interfaces for all API requests/responses
- Shared across all components
- IntelliSense support in your editor

### 4. **Global Toast Notifications** (`app/providers.tsx`)
- React Toastify integration
- Automatic error/success notifications
- Positioned at bottom-right

### 5. **Documentation**
- `API_INTEGRATION_GUIDE.md`: Detailed endpoint documentation
- `ADDITIONAL_APIS_RECOMMENDATIONS.md`: Recommended new APIs for better UX
- `.env.example`: Environment variables template

---

## 🚀 Getting Started

### Step 1: Install Dependencies
```bash
cd path/to/laundrify
npm install
```

✅ Already done! Includes:
- `axios`: HTTP client
- `react-toastify`: Toast notifications

### Step 2: Configure Environment Variables

Create `.env.local` in the project root:

```bash
# Backend API
NEXT_PUBLIC_API_BASE=http://localhost:8080

# Optional: Additional configurations
# NEXT_PUBLIC_PAYMENT_KEY=your_key_here
```

**Important**: 
- Only use `NEXT_PUBLIC_` for non-secret values
- Add `.env.local` to `.gitignore` (already done)
- Different values for development/production? Create `.env.production.local`

### Step 3: Verify Backend is Running

Ensure your Spring Boot backend is running:
```bash
# Backend should be accessible at:
http://localhost:8080
```

### Step 4: Start Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000` and test the login flow.

---

## 📋 File Structure

```
laundrify/
├── lib/
│   ├── api.ts                    # Axios instance with interceptors
│   ├── auth.ts                   # Old auth utilities (keep for compatibility)
│   ├── types.ts                  # TypeScript interfaces
│   └── hooks/
│       ├── index.ts              # Export all hooks
│       ├── useApiCall.ts          # Generic API hook
│       ├── useAuthApi.ts          # Authentication hooks
│       ├── useOrderApi.ts         # Order management hooks
│       └── useProfileApi.ts       # Profile & user hooks
├── contexts/
│   └── AuthContext.tsx           # Global auth state (React Context)
├── app/
│   ├── providers.tsx             # Global providers (Auth + Toast)
│   ├── login/page.tsx            # Login page (example)
│   ├── customer/dashboard/page.tsx  # Customer dashboard (example)
│   └── ... (other pages)
├── .env.example                  # Environment variables template
├── .env.local                    # Your local config (git-ignored)
├── API_INTEGRATION_GUIDE.md      # Detailed API documentation
└── ADDITIONAL_APIS_RECOMMENDATIONS.md  # Suggested new APIs
```

---

## 🔐 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Authentication & Token Flow                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User logs in via LoginPage                                 │
│          ↓                                                       │
│  2. useAuthApi.login() sends credentials to backend            │
│          ↓                                                       │
│  3. Backend returns { token, refreshToken, user }              │
│          ↓                                                       │
│  4. Tokens stored: token (memory), refreshToken (localStorage) │
│          ↓                                                       │
│  5. AuthContext updated with user data                         │
│          ↓                                                       │
│  6. User redirected to dashboard                               │
│                                                                 │
│  On Every API Call:                                            │
│          ↓                                                       │
│  Interceptor adds "Authorization: Bearer {token}" header       │
│                                                                 │
│  If API Returns 401:                                           │
│          ↓                                                       │
│  Interceptor calls refresh endpoint with refreshToken          │
│          ↓                                                       │
│  New token stored, request retried automatically               │
│                                                                 │
│  If Refresh Fails:                                             │
│          ↓                                                       │
│  User redirected to login (session expired)                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 💻 Common Usage Patterns

### Pattern 1: Login & Store User
```typescript
// app/login/page.tsx
import { useAuthApi } from "@/lib/hooks";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const { signin, loading, error } = useAuthApi();

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await signin({ email, password });
      
      // Store in context
      login(
        {
          userId: response.userId,
          email: response.email,
          name: response.name,
          role: response.role,
        },
        response.token,
        response.refreshToken
      );
      
      // Redirect to dashboard
      router.push(`/${response.role.toLowerCase()}/dashboard`);
    } catch (err) {
      // Error toast shown automatically
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handleLogin(email, password);
    }}>
      {/* form fields */}
    </form>
  );
}
```

### Pattern 2: Load & Display Data
```typescript
// app/customer/dashboard/page.tsx
import { useOrderApi } from "@/lib/hooks";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { getCustomerOrders, loading, error } = useOrderApi();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getCustomerOrders(user.userId);
        setOrders(data);
      } catch (err) {
        // Error handled automatically
      }
    };

    if (user?.userId) {
      fetchOrders();
    }
  }, [user?.userId]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      {orders.map(order => (
        <OrderCard key={order.orderId} order={order} />
      ))}
    </div>
  );
}
```

### Pattern 3: Perform Action & Handle Response
```typescript
// Place an order
import { useOrderApi } from "@/lib/hooks";
import { useAuth } from "@/contexts/AuthContext";

export default function PlaceOrderPage() {
  const { user } = useAuth();
  const { createOrder, loading } = useOrderApi();

  const handlePlaceOrder = async (laundryId: string, items: any[]) => {
    try {
      const order = await createOrder({
        laundryId,
        items,
        notes: "Special instructions",
      });

      // Success! Order created
      console.log("Order ID:", order.orderId);
      router.push(`/orders/${order.orderId}`);
    } catch (err) {
      // Error toast shown automatically
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handlePlaceOrder(selectedLaundry, basket);
    }}>
      {loading && <span>Processing...</span>}
      {/* form fields */}
    </form>
  );
}
```

---

## 🎯 Available Hooks

### useAuthApi
```typescript
const {
  signup,                        // (request: SignupRequest) => Promise<AuthResponse>
  login,                         // (request: LoginRequest) => Promise<AuthResponse>
  completeDriverRegistration,    // (reg: DriverRegistration) => Promise<any>
  completeLaundryRegistration,   // (reg: LaundryRegistration) => Promise<any>
  logout,                        // () => void
  loading,                       // boolean
  error,                         // string | null
} = useAuthApi();
```

### useOrderApi
```typescript
const {
  createOrder,                   // (req: CreateOrderRequest) => Promise<Order>
  getOrder,                      // (orderId: string) => Promise<Order>
  getCustomerOrders,             // (customerId: string) => Promise<Order[]>
  getLaundryOrders,              // (laundryId: string) => Promise<Order[]>
  getDriverOrders,               // (driverId: string) => Promise<Order[]>
  updateOrderStatus,             // (orderId: string, status: string) => Promise<Order>
  cancelOrder,                   // (orderId: string) => Promise<Order>
  initiatePayment,               // (payment: PaymentInitiation) => Promise<PaymentResponse>
  confirmPayment,                // (paymentId: string) => Promise<any>
  loading,                       // boolean
  error,                         // string | null
} = useOrderApi();
```

### useProfileApi
```typescript
const {
  getUserProfile,                // (userId: string) => Promise<User>
  getDriverProfile,              // (userId: string) => Promise<DriverProfile>
  getDriverProfileById,          // (driverId: string) => Promise<DriverProfile>
  updateDriverProfile,           // (driverId: string, updates: Partial<DriverProfile>) => Promise<DriverProfile>
  updateDriverStatus,            // (driverId: string, status: string) => Promise<DriverProfile>
  getLaundryProfile,             // (laundryId: string) => Promise<LaundryProfile>
  updateLaundryProfile,          // (laundryId: string, updates: Partial<LaundryProfile>) => Promise<LaundryProfile>
  getAllLaundries,               // () => Promise<LaundryProfile[]>
  searchLaundries,               // (query: string) => Promise<LaundryProfile[]>
  loading,                       // boolean
  error,                         // string | null
} = useProfileApi();
```

### useApiCall (Generic)
```typescript
const {
  data,                          // T | null
  loading,                       // boolean
  error,                         // string | null
  execute,                       // () => Promise<T>
} = useApiCall<T>(
  endpoint,                      // string
  method,                        // "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  payload,                       // any (optional)
  options                        // { showErrorToast?: boolean, showSuccessToast?: boolean }
);
```

---

## 🧪 Testing Your Setup

### Test 1: Verify Configuration
```bash
# Check if environment variable is loaded
npm run dev
# Check browser console: should not show API errors
```

### Test 2: Test Login Flow
1. Go to `http://localhost:3000/login`
2. Enter test credentials from backend
3. Should redirect to dashboard
4. Check browser localStorage: `laundrifyToken` should exist

### Test 3: Test API Call
1. Go to customer dashboard
2. Open DevTools → Network tab
3. Should see API calls to backend
4. Check Authorization header includes Bearer token

### Test 4: Test Error Handling
1. Stop backend server
2. Try to load dashboard
3. Should show error toast
4. Check that page doesn't crash

### Test 5: Test Token Refresh
1. Wait for token to expire (or manually set future expiry in localStorage)
2. Make an API call
3. Interceptor should automatically refresh token
4. Request should succeed

---

## ⚙️ Configuration & Customization

### Changing Toast Position
Edit `app/providers.tsx`:
```typescript
<ToastContainer
  position="top-right"  // or "bottom-left", "top-center", etc.
  // ... other props
/>
```

### Changing Timeout Duration
Edit `lib/api.ts`:
```typescript
const api = axios.create({
  timeout: 30000,  // 30 seconds instead of 15
  // ... other config
});
```

### Adding Custom Headers
Edit `lib/api.ts`:
```typescript
api.interceptors.request.use((config) => {
  config.headers["X-Custom-Header"] = "value";
  return config;
});
```

### Adding Logging for Debugging
Edit `lib/api.ts`:
```typescript
api.interceptors.response.use(
  (response) => {
    console.log('[API Response]', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('[API Error]', error.config?.url, error.response?.data);
    return Promise.reject(error);
  }
);
```

---

## 🐛 Debugging Tips

### Use Browser DevTools

**Network Tab:**
- Click each request to see request/response body
- Check Authorization header
- Verify response status codes

**Application Tab:**
- Storage → Local Storage
- Check `laundrifyToken` and `laundrifyUser`
- Clear all data to test fresh login

**Console Tab:**
- Errors would appear here
- Check for API errors

### Common Issues

**Issue: 401 errors**
- Solution: Token might be expired, login again or clear localStorage

**Issue: CORS errors**
- Solution: Backend needs `@CrossOrigin` enabled

**Issue: API not responding**
- Solution: Check if backend is running at `http://localhost:8080`

**Issue: Token not being sent**
- Solution: Check localStorage has `laundrifyToken`

---

## 📚 Learn More

- **API Endpoints**: See `API_INTEGRATION_GUIDE.md`
- **Recommended APIs**: See `ADDITIONAL_APIS_RECOMMENDATIONS.md`
- **TypeScript Types**: Check `lib/types.ts`
- **Axios Docs**: https://axios-http.com/docs/intro
- **React Toastify Docs**: https://fkhadra.github.io/react-toastify/introduction

---

## 🚀 Next Steps

1. ✅ Test login functionality
2. ✅ Test order creation
3. ✅ Test profile fetching
4. ✅ Implement remaining UI pages using the hooks
5. 📋 Request backend team to implement additional APIs from `ADDITIONAL_APIS_RECOMMENDATIONS.md`
6. 🔄 Add polling/WebSocket for real-time updates (when backend supports it)
7. 📊 Add analytics and monitoring

---

## 📞 Support

For issues with:
- **API Setup**: Check `API_INTEGRATION_GUIDE.md`
- **Backend Endpoints**: Ask backend team or check Spring Boot code
- **React/TypeScript**: Refer to official documentation
- **Axios Interceptors**: Check `lib/api.ts` comments

---

## ✨ Features Summary

✅ Centralized API client with Axios
✅ Automatic token refresh
✅ Request/response interceptors
✅ Automatic error handling & toasting
✅ TypeScript support
✅ Reusable custom hooks
✅ Global auth state management
✅ Environment configuration
✅ Multipart file uploads (for registration)
✅ Comprehensive documentation

Happy coding! 🎉
