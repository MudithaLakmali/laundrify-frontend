# Complete API Integration Summary

## 📦 What You Get

A production-ready API integration layer with:

✅ **Centralized HTTP Client** - Single source of truth for all API calls
✅ **Automatic Token Management** - Handles auth, refresh, and 401 errors
✅ **Type Safety** - Full TypeScript support with IntelliSense
✅ **Error Handling** - Automatic toast notifications for errors
✅ **Reusable Hooks** - useAuthApi, useOrderApi, useProfileApi
✅ **Global State** - React Context for auth state
✅ **Environment Config** - Separate config for dev/prod
✅ **Comprehensive Docs** - This guide + additional resources

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Components                     │
│         (Login, Dashboard, OrderForm, etc.)             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                   Custom Hooks                          │
│  (useAuthApi, useOrderApi, useProfileApi, useApiCall)  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  Axios Instance                         │
│     (lib/api.ts with interceptors & config)            │
└────────────────────┬────────────────────────────────────┘
                     │
      ┌──────────────┴──────────────┐
      ↓                             ↓
┌─────────────┐             ┌──────────────┐
│Request      │             │Response      │
│Interceptor  │             │Interceptor   │
│ - Add token │             │ - Handle 401 │
│ - Add header│             │ - Refresh    │
│ - Log call  │             │ - Parse err  │
└─────────────┘             └──────────────┘
      │                             │
      └──────────────┬──────────────┘
                     ↓
       ┌─────────────────────────────┐
       │  Spring Boot REST API       │
       │  (Backend at :8080)         │
       └─────────────────────────────┘
```

---

## 📁 File Distribution

| File | Purpose | What to do |
|------|---------|-----------|
| `lib/api.ts` | Axios client with interceptors | Use via hooks, don't call directly |
| `lib/types.ts` | TypeScript interfaces | Import types for type safety |
| `lib/auth.ts` | Legacy auth utils | Keep for compatibility |
| `lib/hooks/useAuthApi.ts` | Auth operations | Import for login/signup |
| `lib/hooks/useOrderApi.ts` | Order operations | Import for order management |
| `lib/hooks/useProfileApi.ts` | Profile operations | Import for user/laundry data |
| `lib/hooks/useApiCall.ts` | Generic hook | Use for custom endpoints |
| `contexts/AuthContext.tsx` | Global auth state | Keep as is, use in components |
| `app/providers.tsx` | Toast + Auth providers | Keep as is |
| `.env.local` | Configuration | Update with your values |
| `.env.example` | Config template | Reference for new developers |
| `API_INTEGRATION_GUIDE.md` | Detailed API docs | Share with team |
| `ADDITIONAL_APIS_RECOMMENDATIONS.md` | Future APIs | Share with backend team |
| `SETUP_GUIDE.md` | This guide | Reference for onboarding |

---

## 🎯 Quick Reference

### Import Hooks
```typescript
import { useAuthApi, useOrderApi, useProfileApi } from "@/lib/hooks";
import { useAuth } from "@/contexts/AuthContext";
```

### Login Example
```typescript
const { login } = useAuthApi();
await login({ email: "user@example.com", password: "pass123" });
```

### Create Order Example
```typescript
const { createOrder } = useOrderApi();
const order = await createOrder({
  laundryId: "123",
  items: [{ description: "Shirts", quantity: 3, price: 15 }]
});
```

### Fetch User Profile Example
```typescript
const { getUserProfile } = useProfileApi();
const user = await getUserProfile(userId);
```

### Get Current User
```typescript
const { user, isAuthenticated } = useAuth();
console.log(user.name); // "John Doe"
```

---

## 🔄 Common Workflows

### Workflow 1: User Registration & Login

```
┌──────────────────────────────────────────┐
│ 1. User visits signup page               │
├──────────────────────────────────────────┤
│ 2. Fills form with email, password, name │
├──────────────────────────────────────────┤
│ 3. Selects role (CUSTOMER/DRIVER/LAUNDRY)│
├──────────────────────────────────────────┤
│ 4. Clicks Submit                         │
│         ↓                                 │
│ 5. useAuthApi.signup() called           │
│         ↓                                 │
│ 6. Backend validates & creates user     │
│         ↓                                 │
│ 7. Returns token + refreshToken         │
│         ↓                                 │
│ 8. Stored in localStorage               │
│         ↓                                 │
│ 9. User object in AuthContext           │
│         ↓                                 │
│ 10. Redirect to role-specific page      │
│         ↓                                 │
│ 11. For drivers/laundries: complete     │
│     registration form (multipart upload)│
└──────────────────────────────────────────┘
```

### Workflow 2: Customer Places Order

```
┌──────────────────────────────────────────┐
│ 1. Customer browses laundries            │
│    (useProfileApi.getAllLaundries())     │
├──────────────────────────────────────────┤
│ 2. Selects a laundry & adds items to    │
│    basket                                │
├──────────────────────────────────────────┤
│ 3. Clicks "Place Order"                 │
│         ↓                                 │
│ 4. useOrderApi.createOrder() sends:     │
│    - laundryId                          │
│    - items (description, qty, price)    │
│    - notes, delivery address            │
├──────────────────────────────────────────┤
│ 5. Backend creates Order (PENDING)      │
│         ↓                                 │
│ 6. Returns orderId, totalPrice          │
│         ↓                                 │
│ 7. Redirect to payment page             │
│    (useOrderApi.initiatePayment())      │
├──────────────────────────────────────────┤
│ 8. Customer completes payment           │
│         ↓                                 │
│ 9. Backend updates order status         │
│    (PAID → LAUNDRY_RECEIVED)            │
├──────────────────────────────────────────┤
│ 10. Customer sees order in dashboard    │
│    (useOrderApi.getCustomerOrders())    │
│         ↓                                 │
│ 11. Real-time updates via polling      │
│    or WebSocket (future feature)        │
└──────────────────────────────────────────┘
```

### Workflow 3: Driver Accepts Delivery

```
┌──────────────────────────────────────────┐
│ 1. Driver logs in                        │
│         ↓                                 │
│ 2. Dashboard shows available orders     │
│    (useOrderApi.getDriverOrders())      │
├──────────────────────────────────────────┤
│ 3. Driver clicks "Accept Order"         │
│         ↓                                 │
│ 4. useOrderApi.updateOrderStatus()      │
│    updates status to ASSIGNED           │
├──────────────────────────────────────────┤
│ 5. Driver navigates to pickup location  │
│    (useProfileApi.getDriverProfile())   │
├──────────────────────────────────────────┤
│ 6. Pickup complete, goes to laundry     │
│    → status: IN_PROGRESS                │
├──────────────────────────────────────────┤
│ 7. Laundry finishes, ready for pickup   │
│    → status: READY                      │
├──────────────────────────────────────────┤
│ 8. Driver delivers to customer          │
│    → status: OUT_FOR_DELIVERY           │
├──────────────────────────────────────────┤
│ 9. Delivery confirmed                   │
│    → status: DELIVERED                  │
├──────────────────────────────────────────┤
│ 10. Driver can see earnings             │
│    (useProfileApi.getDriverProfile())   │
└──────────────────────────────────────────┘
```

---

## 📊 Data Flow Example

### Simple Order Creation Flow

```typescript
// 1. Component state
const [selectedLaundry, setSelectedLaundry] = useState(null);
const [basket, setBasket] = useState([]);
const { user } = useAuth();
const { createOrder, loading } = useOrderApi();

// 2. User adds items to basket
const addToBasket = (item) => {
  setBasket([...basket, item]);
};

// 3. User clicks "Order"
const handlePlaceOrder = async () => {
  // 4. Prepare request
  const payload = {
    laundryId: selectedLaundry.laundryId,
    items: basket,
    notes: "Please be careful",
  };

  try {
    // 5. Call API hook
    const newOrder = await createOrder(payload);
    
    // 6. Data returned
    console.log("Order ID:", newOrder.orderId);
    console.log("Total: $", newOrder.totalPrice);
    
    // 7. Update UI
    router.push(`/orders/${newOrder.orderId}`);
  } catch (error) {
    // 8. Error handled automatically (toast shown)
  }
};
```

### Under the Hood

```
createOrder(payload)
  ↓
useOrderApi hook
  ↓
api.post('/api/orders', payload)
  ↓
Request Interceptor:
  - Gets token from localStorage
  - Adds Authorization header: "Bearer {token}"
  - Sends request
  ↓
Backend processes request
  ↓
Backend returns response
  ↓
Response Interceptor:
  - If 401: refresh token & retry
  - If error: extract error message
  - Parse response
  ↓
Hook updates state
  ↓
Hook returns data to component
  ↓
Component updates UI
```

---

## 🛑 Error Handling

All errors are automatically handled:

```typescript
// ❌ What you DON'T need to do:
const handleError = (error) => {
  if (error.response?.status === 401) {
    // Redirect to login
  } else if (error.response?.status === 400) {
    // Show form errors
  }
  // Show toast manually
};

// ✅ What you DO need to do:
try {
  await createOrder(payload);
} catch (error) {
  // Error toast already shown!
  // Just handle business logic
  console.log("Order failed, update UI accordingly");
}
```

Automatic error handling includes:
- HTTP status code mapping
- User-friendly error messages
- Toast notifications
- Logging to console
- 401 token refresh
- Session expiry handling

---

## 🔐 Security Features

### Token Security
- ✅ Tokens auto-refreshed on expiry
- ✅ Automatic 401 handling
- ✅ Session expiry → redirect to login
- ✅ No tokens in URL (always in headers)

### Request Security
- ✅ Bearer token sent on all requests
- ✅ CORS enabled for frontend origin
- ✅ Timeout protection (15 seconds)
- ✅ Request validation at backend

### File Upload Security
- ✅ Multipart requests validated
- ✅ File types checked by backend
- ✅ File size limits enforced
- ✅ Virus scanning possible

---

## 📱 Mobile Responsiveness

The API integration is device-agnostic:

```typescript
// Works on desktop, tablet, mobile
const { getCustomerOrders } = useOrderApi();

// Same API call, same data returned
// Component renders differently based on screen size
```

Use Tailwind CSS for responsive design:
```jsx
<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
  {orders.map(order => (
    <OrderCard key={order.orderId} order={order} />
  ))}
</div>
```

---

## 🧪 Testing Checklist

- [ ] Backend running on http://localhost:8080
- [ ] `.env.local` created with `NEXT_PUBLIC_API_BASE`
- [ ] `npm install` completed
- [ ] `npm run dev` starts without errors
- [ ] Login page loads
- [ ] Can log in with valid credentials
- [ ] Token stored in localStorage
- [ ] Dashboard loads and shows data
- [ ] Can create an order
- [ ] Error handling works (try invalid endpoints)
- [ ] Logout clears tokens
- [ ] DevTools Network tab shows Bearer token

---

## 🚀 Production Deployment

Before deploying:

1. **Update `.env.production.local`**
   ```
   NEXT_PUBLIC_API_BASE=https://api.laundrify.com
   ```

2. **Build optimized bundle**
   ```bash
   npm run build
   npm run start
   ```

3. **Security checks**
   - [ ] No sensitive keys in `.env.local`
   - [ ] CORS restricted to actual domain
   - [ ] HTTPS enabled on frontend & backend
   - [ ] API keys stored on backend, not frontend

4. **Monitor in production**
   - [ ] Check browser console for errors
   - [ ] Monitor API response times
   - [ ] Track toast notifications for errors
   - [ ] Set up error tracking (Sentry, etc.)

---

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS Error | Backend needs `@CrossOrigin` enabled |
| 401 Unauthorized | Login again or refresh token manually |
| API not responding | Check backend is running on port 8080 |
| Toast not showing | Check `app/providers.tsx` includes ToastContainer |
| Token not being sent | Check localStorage for `laundrifyToken` |
| Type errors | Ensure `lib/types.ts` is imported |
| Infinite loading | Check useEffect dependency array |
| Network 404 | Verify endpoint path matches backend routes |

---

## 📚 Documentation Links

- **This project:**
  - `SETUP_GUIDE.md` - Complete setup instructions
  - `API_INTEGRATION_GUIDE.md` - All endpoints explained
  - `ADDITIONAL_APIS_RECOMMENDATIONS.md` - Future APIs

- **External docs:**
  - Axios: https://axios-http.com/docs/intro
  - React Hooks: https://react.dev/reference/react/hooks
  - Next.js: https://nextjs.org/docs
  - TypeScript: https://www.typescriptlang.org/docs/
  - Tailwind: https://tailwindcss.com/docs

---

## ✨ Summary

You now have a **production-ready API integration** with:

1. ✅ Centralized HTTP client
2. ✅ Automatic token management
3. ✅ Type-safe requests/responses
4. ✅ Automatic error handling
5. ✅ Reusable hooks for all operations
6. ✅ Global auth state
7. ✅ Toast notifications
8. ✅ Environment configuration
9. ✅ Comprehensive documentation

**Start building!** Use the hooks in your components and the frontend will handle the rest. 🎉

Questions? Check the docs or ask the backend team for API-specific issues.
