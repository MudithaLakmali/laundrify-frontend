# 📚 Laundrify Frontend - API Integration Documentation Index

## Welcome! 👋

You now have a **complete, production-ready API integration** for the Laundrify frontend. This document helps you navigate all the resources.

---

## 🎯 Start Here (Choose Your Path)

### 👥 I'm a New Developer
1. **Read**: [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Complete setup instructions
2. **Reference**: [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Cheat sheet for common tasks
3. **Deep Dive**: [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md) - Detailed endpoint docs

### 👨‍💼 I'm a Project Manager / Backend Team Lead
1. **Read**: [API_INTEGRATION_SUMMARY.md](./API_INTEGRATION_SUMMARY.md) - High-level overview
2. **Share**: [ADDITIONAL_APIS_RECOMMENDATIONS.md](./ADDITIONAL_APIS_RECOMMENDATIONS.md) - What we need from backend
3. **Reference**: [Documentation Index](#-documentation-reference) - All resources

### 🔧 I'm Fixing Something / Need Help
1. **Check**: [SETUP_GUIDE.md](./SETUP_GUIDE.md#-debugging-tips) - Debugging section
2. **Look up**: [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Common patterns
3. **Deep dive**: [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md) - Endpoint details

---

## 📚 Documentation Reference

### Configuration & Setup
| Document | Purpose | For Whom |
|----------|---------|----------|
| [.env.example](./.env.example) | Environment variables template | All developers |
| [SETUP_GUIDE.md](./SETUP_GUIDE.md) | Complete setup & configuration | New developers |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | Quick cheat sheet | All developers |

### API Documentation
| Document | Purpose | Contains |
|----------|---------|----------|
| [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md) | Detailed API docs | All endpoints, request/response examples |
| [API_INTEGRATION_SUMMARY.md](./API_INTEGRATION_SUMMARY.md) | Overview & architecture | Data flows, workflows, diagrams |
| [ADDITIONAL_APIS_RECOMMENDATIONS.md](./ADDITIONAL_APIS_RECOMMENDATIONS.md) | Future enhancement ideas | Recommended endpoints by priority |

---

## 🛠️ What's Been Set Up For You

### ✅ Core API Infrastructure

| File | What It Does | Status |
|------|-------------|--------|
| `lib/api.ts` | Centralized Axios client with interceptors | ✅ Ready |
| `lib/types.ts` | TypeScript interfaces for all API data | ✅ Ready |
| `lib/hooks/useAuthApi.ts` | Login, signup, registration hooks | ✅ Ready |
| `lib/hooks/useOrderApi.ts` | Order management hooks | ✅ Ready |
| `lib/hooks/useProfileApi.ts` | User & profile hooks | ✅ Ready |
| `lib/hooks/useApiCall.ts` | Generic API call hook | ✅ Ready |
| `app/providers.tsx` | Toast notifications + Auth provider | ✅ Ready |

### ✅ Features Included

- ✅ **Automatic Token Management** - Login/refresh/expiry handled automatically
- ✅ **Error Handling** - All errors caught and shown as toasts
- ✅ **Type Safety** - Full TypeScript support
- ✅ **Request/Response Interceptors** - Centralized request handling
- ✅ **Multipart File Uploads** - For driver/laundry registration
- ✅ **Environment Configuration** - Separate dev/prod configs
- ✅ **Global Auth State** - React Context for current user
- ✅ **Reusable Hooks** - Use the same pattern everywhere

---

## 🚀 Quick Start (5 Minutes)

```bash
# 1. Create environment config
echo "NEXT_PUBLIC_API_BASE=http://localhost:8080" > .env.local

# 2. Start dev server
npm run dev

# 3. Test login at http://localhost:3000/login
```

---

## 📖 Architecture Overview

```
Components (React)
    ↓
Custom Hooks (useAuthApi, useOrderApi, useProfileApi)
    ↓
Axios Client (lib/api.ts)
    ↓
Interceptors (Token + Error Handling)
    ↓
Backend API @ http://localhost:8080
```

---

## 🔑 Key Imports

Use these in any component:

```typescript
// Hooks
import { useAuthApi, useOrderApi, useProfileApi } from "@/lib/hooks";

// Context
import { useAuth } from "@/contexts/AuthContext";

// Types
import { Order, User, UserRole, CreateOrderRequest } from "@/lib/types";
```

---

## 🎯 Common Tasks Quick Links

### User Authentication
- **Login**: See [API_INTEGRATION_GUIDE.md → POST /api/auth/login](./API_INTEGRATION_GUIDE.md)
- **Signup**: See [API_INTEGRATION_GUIDE.md → POST /api/auth/signup](./API_INTEGRATION_GUIDE.md)
- **Get Current User**: Use `useAuth()` hook from AuthContext

### Order Management
- **Create Order**: [useOrderApi.createOrder()](./QUICK_REFERENCE.md)
- **View Orders**: [useOrderApi.getCustomerOrders()](./QUICK_REFERENCE.md)
- **Track Order**: [useOrderApi.getOrder()](./QUICK_REFERENCE.md)
- **Update Status**: [useOrderApi.updateOrderStatus()](./QUICK_REFERENCE.md)
- **Make Payment**: [useOrderApi.initiatePayment()](./QUICK_REFERENCE.md)

### Profile Management
- **View Profile**: [useProfileApi.getUserProfile()](./QUICK_REFERENCE.md)
- **Browse Laundries**: [useProfileApi.getAllLaundries()](./QUICK_REFERENCE.md)
- **Search Laundries**: [useProfileApi.searchLaundries()](./QUICK_REFERENCE.md)
- **Driver Registration**: [useAuthApi.completeDriverRegistration()](./QUICK_REFERENCE.md)
- **Laundry Registration**: [useAuthApi.completeLaundryRegistration()](./QUICK_REFERENCE.md)

---

## 🧪 Testing Your Setup

### Verify Environment
```bash
npm run dev
# Should start without errors
```

### Test Login Flow
1. Go to `http://localhost:3000/login`
2. Enter test credentials
3. Should redirect to dashboard
4. Check DevTools → Application → LocalStorage → `laundrifyToken` exists

### Test API Calls
1. Go to DevTools → Network → Filter by XHR/Fetch
2. Make any API call (e.g., fetch orders)
3. Should see request headers include `Authorization: Bearer {token}`

### Test Error Handling
1. Stop backend server
2. Try to make API call
3. Should show error toast (no crash)

---

## 📱 File Structure

```
laundrify/
├── lib/
│   ├── api.ts                      # Main API client
│   ├── types.ts                    # TypeScript types
│   ├── auth.ts                     # Legacy (keep for compatibility)
│   └── hooks/
│       ├── index.ts                # Export all hooks
│       ├── useApiCall.ts           # Generic hook
│       ├── useAuthApi.ts           # Auth operations
│       ├── useOrderApi.ts          # Order operations
│       └── useProfileApi.ts        # Profile operations
├── contexts/
│   └── AuthContext.tsx             # Global auth state
├── app/
│   ├── providers.tsx               # Auth + Toast providers
│   ├── login/page.tsx              # Login page
│   ├── customer/dashboard/page.tsx # Dashboard
│   └── ... (other pages)
├── .env.local                      # Your config (git-ignored)
├── .env.example                    # Config template
│
├── 📚 DOCUMENTATION FILES:
├── SETUP_GUIDE.md                  # Complete setup instructions
├── API_INTEGRATION_GUIDE.md        # All endpoints explained
├── API_INTEGRATION_SUMMARY.md      # Architecture & workflows
├── ADDITIONAL_APIS_RECOMMENDATIONS.md # Future APIs to build
├── QUICK_REFERENCE.md              # Cheat sheet
└── README.md                       # This file (Documentation Index)
```

---

## 🎓 Learning Path

### Level 1: Getting Started (30 minutes)
1. Read [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)
2. Follow [SETUP_GUIDE.md](./SETUP_GUIDE.md#-getting-started)
3. Test login flow
4. ✅ You can now use the hooks!

### Level 2: Building Features (2 hours)
1. Read [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md)
2. Study the example workflows in [API_INTEGRATION_SUMMARY.md](./API_INTEGRATION_SUMMARY.md)
3. Implement a full feature (e.g., create order flow)
4. ✅ You can now build complete workflows!

### Level 3: Advanced (4 hours)
1. Study [lib/api.ts](./lib/api.ts) - Request/response interceptors
2. Review [lib/hooks/useApiCall.ts](./lib/hooks/useApiCall.ts) - Generic hook pattern
3. Understand token refresh flow in [SETUP_GUIDE.md → Authentication Flow](./SETUP_GUIDE.md)
4. Add custom interceptor logic for your use case
5. ✅ You can now customize and extend the system!

---

## 🤔 FAQ

**Q: Where do I put my API calls?**
A: Use the hooks in components via `useOrderApi()`, `useAuthApi()`, etc.

**Q: How are tokens stored?**
A: `token` in memory (React Context), `refreshToken` in localStorage, both auto-managed.

**Q: What if token expires?**
A: Axios interceptor automatically refreshes it. No action needed.

**Q: How do I handle errors?**
A: Errors show as toasts automatically. Catch exceptions for custom handling.

**Q: Can I add custom API endpoints?**
A: Yes! Use `useApiCall()` or add to respective hook files.

**Q: Is this production-ready?**
A: Yes! Includes auth, error handling, types, and best practices.

**Q: Where's the backend code?**
A: Check with backend team or Spring Boot repository.

**Q: How do I add more hooks?**
A: Create new file in `lib/hooks/`, export from `index.ts`.

---

## 🚨 Common Issues & Solutions

| Issue | Solution | Reference |
|-------|----------|-----------|
| CORS Error | Check backend `@CrossOrigin` config | [SETUP_GUIDE → Common Issues](./SETUP_GUIDE.md) |
| 401 Errors | Login again or clear localStorage | [SETUP_GUIDE → Debugging](./SETUP_GUIDE.md) |
| API not responding | Check backend running on :8080 | [SETUP_GUIDE → Configuration](./SETUP_GUIDE.md) |
| No toast shown | Verify `app/providers.tsx` includes ToastContainer | [SETUP_GUIDE → Customization](./SETUP_GUIDE.md) |
| Token not sent | Check localStorage for `laundrifyToken` | [SETUP_GUIDE → Test Your Setup](./SETUP_GUIDE.md) |

---

## 📞 Support & Questions

### For API Design Questions
→ Check [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md)

### For Configuration Issues
→ Check [SETUP_GUIDE.md](./SETUP_GUIDE.md)

### For Quick Code Examples
→ Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)

### For Backend Communication
→ Share [ADDITIONAL_APIS_RECOMMENDATIONS.md](./ADDITIONAL_APIS_RECOMMENDATIONS.md)

### For Architecture Understanding
→ Check [API_INTEGRATION_SUMMARY.md](./API_INTEGRATION_SUMMARY.md)

---

## ✨ Features at a Glance

```
✅ Centralized HTTP Client
✅ Automatic Token Management
✅ Request/Response Interceptors
✅ Error Handling & Toast Notifications
✅ TypeScript Support & Type Safety
✅ Reusable Custom Hooks
✅ Global Auth State (React Context)
✅ Environment Configuration
✅ Multipart File Upload Support
✅ Automatic Token Refresh (401 Handling)
✅ Session Expiry Management
✅ CORS Configuration Ready
✅ Production-Ready Security Practices
✅ Comprehensive Documentation
```

---

## 🎯 Next Steps

1. ✅ **Setup**: Follow [SETUP_GUIDE.md](./SETUP_GUIDE.md)
2. 🚀 **Build**: Use [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) while coding
3. 📖 **Reference**: Consult [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md) for details
4. 🔮 **Plan Future**: Review [ADDITIONAL_APIS_RECOMMENDATIONS.md](./ADDITIONAL_APIS_RECOMMENDATIONS.md)
5. 🤝 **Collaborate**: Share docs with backend & QA teams

---

## 📊 Integration Status

| Component | Status | Documentation |
|-----------|--------|---------------|
| API Client | ✅ Ready | lib/api.ts |
| Auth Hooks | ✅ Ready | API_INTEGRATION_GUIDE.md |
| Order Hooks | ✅ Ready | API_INTEGRATION_GUIDE.md |
| Profile Hooks | ✅ Ready | API_INTEGRATION_GUIDE.md |
| Error Handling | ✅ Ready | API_INTEGRATION_SUMMARY.md |
| Type Safety | ✅ Ready | lib/types.ts |
| Toast Notifications | ✅ Ready | app/providers.tsx |
| Token Management | ✅ Ready | SETUP_GUIDE.md |
| Environment Config | ✅ Ready | .env.example |

---

## 🎉 You're All Set!

Everything is configured and ready to use. Pick a documentation file based on what you need, and start building! 

**Happy coding!** 🚀

---

*Last updated: May 30, 2026*
*Questions? Check the relevant documentation file above.*
