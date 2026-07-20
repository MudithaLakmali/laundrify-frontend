# Laundrify API - Quick Reference Card

## 🚀 Quick Start (5 Minutes)

```bash
# 1. Configure
echo "NEXT_PUBLIC_API_BASE=http://localhost:8080" > .env.local

# 2. Install
npm install

# 3. Run
npm run dev
```

---

## 📌 Import Essentials

```typescript
// Hooks
import { useAuthApi, useOrderApi, useProfileApi } from "@/lib/hooks";

// Context
import { useAuth } from "@/contexts/AuthContext";

// Types
import { Order, User, DriverProfile, LaundryProfile } from "@/lib/types";
```

---

## 🔑 useAuthApi

```typescript
const { signup, login, logout, loading, error } = useAuthApi();

// Sign up
await signup({
  email: "user@example.com",
  password: "pass123",
  name: "John Doe",
  role: "CUSTOMER"
});

// Login
await login({
  email: "user@example.com",
  password: "pass123"
});

// Complete registration (Driver)
await completeDriverRegistration({
  userId,
  licenseNumber: "ABC123",
  vehicleType: "Car",
  vehiclePlate: "ABC-1234",
  phoneNumber: "+94771234567",
  licenseDocument: file1,
  vehicleDocument: file2
});

// Complete registration (Laundry)
await completeLaundryRegistration({
  userId,
  laundryName: "Clean & Fresh",
  address: "123 Main St",
  phoneNumber: "+94771234567",
  description: "Premium laundry services",
  logo: logoFile,
  shopImage: shopImageFile
});

// Logout
logout();
```

---

## 📦 useOrderApi

```typescript
const {
  createOrder, getOrder, getCustomerOrders, updateOrderStatus,
  initiatePayment, cancelOrder, loading, error
} = useOrderApi();

// Create order
const order = await createOrder({
  laundryId: "123",
  items: [
    { description: "Shirts", quantity: 3, price: 15 }
  ],
  notes: "Handle with care",
  deliveryAddress: "123 Main St"
});

// Get order by ID
const order = await getOrder("order-123");

// Get all customer orders
const orders = await getCustomerOrders(userId);

// Update status
await updateOrderStatus("order-123", "ACCEPTED");

// Initiate payment
const payment = await initiatePayment({
  orderId: "order-123",
  amount: 45.00
});
window.open(payment.paymentUrl); // Redirect to payment

// Cancel order
await cancelOrder("order-123");
```

---

## 👤 useProfileApi

```typescript
const {
  getUserProfile, getDriverProfile, getAllLaundries,
  updateDriverStatus, loading, error
} = useProfileApi();

// Get user profile
const user = await getUserProfile(userId);

// Get driver profile
const driver = await getDriverProfile(userId);

// Get all laundries
const laundries = await getAllLaundries();

// Update driver status
await updateDriverStatus(driverId, "AVAILABLE");

// Search laundries
const results = await searchLaundries("near me");
```

---

## 🎮 useAuth (Context)

```typescript
const { user, isAuthenticated, login, logout } = useAuth();

// Current user
console.log(user?.name);        // "John Doe"
console.log(user?.role);        // "CUSTOMER"
console.log(isAuthenticated);   // true

// Update user (from auth response)
login(userData, token, refreshToken);

// Logout
logout();
```

---

## 🎯 Common Patterns

### Pattern 1: Load Data on Component Mount
```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const { getOrder } = useOrderApi();

useEffect(() => {
  const fetchData = async () => {
    try {
      const result = await getOrder(orderId);
      setData(result);
    } finally {
      setLoading(false);
    }
  };
  
  fetchData();
}, [orderId]);

if (loading) return <LoadingSpinner />;
return <OrderDetails order={data} />;
```

### Pattern 2: Form Submission
```typescript
const [loading, setLoading] = useState(false);
const { createOrder } = useOrderApi();

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  
  try {
    await createOrder(formData);
    router.push("/success");
  } catch (error) {
    // Error toast shown automatically
  } finally {
    setLoading(false);
  }
};

return (
  <form onSubmit={handleSubmit}>
    {/* form fields */}
    <button disabled={loading}>
      {loading ? "Processing..." : "Submit"}
    </button>
  </form>
);
```

### Pattern 3: Conditional Rendering
```typescript
const { user, isAuthenticated } = useAuth();

return (
  <>
    {isAuthenticated ? (
      <Dashboard user={user} />
    ) : (
      <LoginPrompt />
    )}
  </>
);
```

---

## 🔴 Status Codes Reference

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Continue normally |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Check form validation |
| 401 | Unauthorized | Token expired, login again |
| 403 | Forbidden | Don't have permission |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Backend issue, retry later |

---

## 📋 Order Status Flow

```
PENDING → ACCEPTED → IN_PROGRESS → READY → OUT_FOR_DELIVERY → DELIVERED
         ↓                                                     
         ├→ CANCELLED
```

Driver/Laundry updates status; customer sees updates in real-time.

---

## 🗂️ Project Structure

```
lib/
├── api.ts              ← Axios client
├── types.ts            ← TypeScript interfaces
└── hooks/
    ├── useAuthApi.ts
    ├── useOrderApi.ts
    ├── useProfileApi.ts
    └── useApiCall.ts
```

---

## ⚙️ Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_BASE=http://localhost:8080
```

For production, create `.env.production.local`:
```bash
NEXT_PUBLIC_API_BASE=https://api.laundrify.com
```

---

## 🛠️ Debugging

```typescript
// Check current user in storage
localStorage.getItem('laundrifyUser');

// Check token exists
localStorage.getItem('laundrifyToken');

// Clear all auth data
localStorage.clear();

// Check API calls (DevTools → Network → Filter: XHR/Fetch)
// Look for Authorization header: Bearer {token}
```

---

## 📱 Pages to Create/Update

1. `/login` - Use `useAuthApi.login()`
2. `/signup` - Use `useAuthApi.signup()`
3. `/customer/dashboard` - Use `useOrderApi.getCustomerOrders()`, `useProfileApi.getAllLaundries()`
4. `/driver/dashboard` - Use `useOrderApi.getDriverOrders()`, `useProfileApi.getDriverProfile()`
5. `/laundry/dashboard` - Use `useOrderApi.getLaundryOrders()`, `useProfileApi.getLaundryProfile()`
6. `/orders/{id}` - Use `useOrderApi.getOrder()`
7. `/checkout` - Use `useOrderApi.initiatePayment()`

---

## 🎯 Type Safety Examples

```typescript
// Good - TypeScript catches errors
import { Order, CreateOrderRequest } from "@/lib/types";

const order: Order = await getOrder(id);
order.totalPrice;  // ✓ Property exists
order.invalidProp; // ✗ Error: property doesn't exist

const request: CreateOrderRequest = {
  laundryId: "123",
  items: [{ description: "...", quantity: 1, price: 10 }],
};
```

---

## 🚨 Handle Errors

```typescript
// All errors automatically show toast!
try {
  await someApiCall();
} catch (error) {
  // Toast already displayed
  // Just handle UI state if needed
  console.log("API failed, show error state");
}
```

---

## ✅ Verification Checklist

- [ ] Backend running on http://localhost:8080
- [ ] `.env.local` has `NEXT_PUBLIC_API_BASE`
- [ ] `npm run dev` starts successfully
- [ ] Can login
- [ ] Token visible in localStorage
- [ ] API requests show Bearer token in Network tab
- [ ] Errors show as toast notifications
- [ ] No CORS errors

---

## 📞 Quick Links

- 📖 Full Docs: `API_INTEGRATION_GUIDE.md`
- 🏗️ Setup: `SETUP_GUIDE.md`
- 🔮 Future APIs: `ADDITIONAL_APIS_RECOMMENDATIONS.md`
- 🎨 Summary: `API_INTEGRATION_SUMMARY.md`
- 💻 Axios Docs: https://axios-http.com/
- ⚛️ React Docs: https://react.dev/

---

## 🎯 Next Steps

1. Create `.env.local` with API_BASE
2. Implement login page
3. Implement customer dashboard
4. Implement order creation flow
5. Implement payment flow
6. Test with real backend

**Let's build! 🚀**
