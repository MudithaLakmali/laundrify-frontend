# Recommended Additional APIs for Better UX

## Executive Summary

This document outlines APIs that should be added to the Laundrify backend to provide a significantly better user experience. These endpoints are organized by priority and user role.

---

## 🔴 HIGH PRIORITY (Should Implement First)

### 1. Real-time Order Status Updates
**Why**: Customers need to know where their orders are without constantly refreshing

**Endpoints Needed**:
```
WebSocket: /ws/orders/{orderId}
or
Server-Sent Events: GET /api/stream/orders/{orderId}?token={token}
```

**Benefits**:
- Customers see live status updates (e.g., "Delivered" appears instantly)
- Drivers see assignment requests in real-time
- Laundries see new orders without refresh
- Reduced API calls overall

**Implementation Suggestion**:
```typescript
// lib/hooks/useOrderWebSocket.ts
export function useOrderWebSocket(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8080/ws/orders/${orderId}`);
    ws.onmessage = (e) => {
      const updatedOrder = JSON.parse(e.data);
      setOrder(updatedOrder);
    };
    return () => ws.close();
  }, [orderId]);
  
  return order;
}
```

---

### 2. Laundry Search & Filtering
**Why**: Customers need to find laundries easily based on location, rating, services, etc.

**Endpoints Needed**:
```
GET /api/laundry/search?q={query}&radius={km}&minRating={rating}&services={tags}
GET /api/laundry?page={n}&limit={size}&sortBy=rating|distance|reviews
GET /api/laundry/{laundryId}/services
GET /api/laundry/{laundryId}/reviews
```

**Response Examples**:
```typescript
// Search result
{
  laundries: LaundryProfile[];
  total: number;
  page: number;
  totalPages: number;
}

// Services
{
  services: Array<{
    serviceId: string;
    name: string; // "Same-Day", "Ironing", "Dry Cleaning"
    price: number;
    turnaroundTime: "24h" | "48h" | "Same-Day";
    description: string;
  }>;
}

// Reviews
{
  reviews: Array<{
    reviewId: string;
    customerId: string;
    rating: 1-5;
    comment: string;
    createdAt: string;
    reviewerName: string;
  }>;
  averageRating: number;
  totalReviews: number;
}
```

**UI Benefits**:
- Map view showing nearby laundries
- Filter by service type
- Sort by rating/distance
- View customer reviews

---

### 3. Order Tracking with Estimated Delivery Time
**Why**: SLA management and proper customer expectations

**Endpoints Needed**:
```
GET /api/orders/{orderId}/tracking
GET /api/orders/{orderId}/eta
PATCH /api/orders/{orderId}/notes

Response:
{
  currentStatus: "IN_PROGRESS";
  estimatedDelivery: "2024-12-25T15:30:00Z";
  pickupTime?: "2024-12-25T10:00:00Z";
  readyTime?: "2024-12-25T14:00:00Z";
  deliveryTime?: null;
  driverLocation?: { latitude: number; longitude: number };
  driverName: string;
  driverPhone: string;
  vehiclePlate: string;
  customerNotes?: string;
}
```

**UI Benefits**:
- Timeline view of order progress
- Live driver location on map
- Estimated delivery countdown
- Driver contact info
- Customer can leave notes

---

### 4. Rating & Review System
**Why**: Build trust and allow customers to rate services

**Endpoints Needed**:
```
POST /api/orders/{orderId}/review
{
  rating: 1-5;
  comment: string;
  photoUrls?: string[];
}

GET /api/reviews/user/{userId}
GET /api/reviews/laundry/{laundryId}

PATCH /api/reviews/{reviewId}
DELETE /api/reviews/{reviewId}
```

**Response**:
```typescript
{
  reviewId: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  laundryResponse?: string; // Laundry can respond to reviews
}
```

**Benefits**:
- Social proof for laundries
- Feedback loop for service improvement
- Discoverability through ratings

---

### 5. Driver Location Sharing & Route Optimization
**Why**: Enable real-time tracking and efficient delivery

**Endpoints Needed**:
```
POST /api/driver/location
{
  driverId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

GET /api/orders/{orderId}/driver/location
GET /api/driver/{driverId}/available-orders

Response:
{
  orderId: string;
  pickupLocation: { lat: number; lng: number };
  deliveryLocation: { lat: number; lng: number };
  estimatedDistance: number;
  estimatedTime: number; // in minutes
  customerName: string;
  customerPhone: string;
  items: string[];
}
```

**Benefits**:
- Real-time delivery tracking for customers
- Route optimization for drivers
- Navigation integration (Google Maps)

---

## 🟡 MEDIUM PRIORITY (Nice to Have)

### 6. Order History & Analytics
**Endpoints**:
```
GET /api/orders/customer/{customerId}?status={filter}&startDate={date}&endDate={date}&page={n}
GET /api/customer/analytics
{
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  topLaundries: LaundryProfile[];
  recentOrders: Order[];
  ordersTrend: Array<{ date: string; count: number }>;
}
```

---

### 7. Payment History & Receipts
**Endpoints**:
```
GET /api/payments/customer/{customerId}?page={n}
{
  paymentId: string;
  orderId: string;
  amount: number;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
  method: "CARD" | "MOBILE_MONEY" | "BANK_TRANSFER";
  createdAt: string;
  receipt: { url: string; }; // PDF receipt
}

POST /api/payments/{paymentId}/refund
GET /api/payments/{paymentId}/receipt
```

---

### 8. Notifications & Alerts
**Endpoints**:
```
GET /api/notifications?limit={n}
{
  notificationId: string;
  type: "ORDER_STATUS" | "PAYMENT_ALERT" | "PROMOTION" | "DRIVER_NEARBY";
  title: string;
  message: string;
  data: any;
  read: boolean;
  createdAt: string;
}

POST /api/notifications/{notificationId}/read
PUT /api/user/notification-preferences
{
  email: boolean;
  sms: boolean;
  push: boolean;
  orderUpdates: boolean;
  promotions: boolean;
}
```

**Real-time via WebSocket**:
```
WebSocket: /ws/notifications
```

---

### 9. Favorites & Saved Addresses
**Endpoints**:
```
GET /api/customer/favorites
POST /api/customer/favorites/{laundryId}
DELETE /api/customer/favorites/{laundryId}

GET /api/customer/addresses
POST /api/customer/addresses
{
  label: "Home" | "Office" | "Custom";
  street: string;
  city: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

PUT /api/customer/addresses/{addressId}
DELETE /api/customer/addresses/{addressId}
```

---

### 10. Promotions & Discount Codes
**Endpoints**:
```
GET /api/promotions?laundryId={optional}
{
  promotionId: string;
  title: string;
  description: string;
  discount: number;
  discountType: "PERCENTAGE" | "FIXED";
  applicableTo: string[]; // laundry IDs
  minOrder: number;
  validFrom: string;
  validUntil: string;
  code?: string; // If applicable
}

POST /api/orders/{orderId}/apply-coupon
{
  couponCode: string;
}

Response:
{
  discountAmount: number;
  newTotal: number;
}
```

---

## 🟢 LOW PRIORITY (Future Enhancements)

### 11. Driver Earnings & Payouts
**Endpoints**:
```
GET /api/driver/{driverId}/earnings
{
  totalEarnings: number;
  thisMonth: number;
  thisWeek: number;
  pending: number;
  payoutSchedule: string; // "Weekly", "Monthly"
}

GET /api/driver/{driverId}/earnings/history?startDate={d}&endDate={d}
POST /api/driver/{driverId}/payout-request
GET /api/driver/{driverId}/payout-status
```

---

### 12. Laundry Analytics Dashboard
**Endpoints**:
```
GET /api/laundry/{laundryId}/analytics
{
  totalOrders: number;
  completionRate: number;
  averageRating: number;
  revenue: number;
  topItems: Array<{ item: string; count: number }>;
  busy Hours: Array<{ hour: number; orders: number }>;
  ordersTrend: Array<{ date: string; count: number }>;
  customerRetention: number;
}

GET /api/laundry/{laundryId}/orders?status={filter}&date={range}
```

---

### 13. Multi-language Support
**Endpoints**:
```
GET /api/translations/{language}
GET /api/user/language

PUT /api/user/language
{
  language: "en" | "si" | "ta" | ...;
}
```

---

### 14. Chat Support System
**Endpoints**:
```
WebSocket: /ws/chat/{roomId}
GET /api/chat/history/{orderId}
POST /api/chat/send
{
  recipientId: string;
  orderId: string;
  message: string;
}

GET /api/chat/conversations
```

---

### 15. Booking Slots (Schedule Pickup)
**Endpoints**:
```
GET /api/laundry/{laundryId}/available-slots?date={date}
{
  slots: Array<{
    slotId: string;
    time: string;
    available: boolean;
    price?: number;
  }>;
}

POST /api/orders/{orderId}/schedule-pickup
{
  slotId: string;
  address: string;
}

POST /api/orders/{orderId}/schedule-delivery
{
  slotId: string;
  address: string;
}
```

---

## Implementation Priority Roadmap

### Phase 1 (Sprint 1-2): Core Experience
1. ✅ Real-time order tracking (WebSocket)
2. ✅ Laundry search & filtering
3. ✅ Order tracking with ETA
4. ✅ Rating & review system
5. ✅ Driver location tracking

### Phase 2 (Sprint 3-4): Payment & Notifications
6. Payment history & receipts
7. Notifications & alerts
8. Favorites & saved addresses
9. Promotions & coupons

### Phase 3 (Sprint 5+): Analytics & Advanced
10. Earnings dashboard (driver)
11. Laundry analytics
12. Multi-language support
13. Chat support
14. Booking slots

---

## API Design Guidelines for Backend Team

When implementing these additional endpoints, please follow:

1. **Pagination**: Always include `page`, `limit`, `total`, `totalPages`
2. **Filtering**: Use query parameters for filters (status, date range, etc.)
3. **Sorting**: Support `sortBy` and `order` (ASC/DESC) parameters
4. **Error Responses**: Use consistent error format:
   ```json
   {
     "success": false,
     "message": "User-friendly error message",
     "errors": { "field": "specific error" },
     "code": "ERROR_CODE"
   }
   ```
5. **Timestamps**: Always use ISO 8601 format
6. **Authentication**: Require Bearer token for all requests
7. **CORS**: Ensure CORS headers are properly configured
8. **Rate Limiting**: Implement to prevent abuse
9. **Caching**: Use HTTP cache headers where appropriate
10. **API Versioning**: Consider `/api/v2` for future changes

---

## Suggested Frontend Libraries

To support these additional APIs:

```json
{
  "dependencies": {
    "axios": "^1.6.0",
    "react-toastify": "^10.0.0",
    "react-query": "^3.39.3",  // For caching & background refetching
    "zustand": "^4.4.0",        // For state management
    "leaflet": "^1.9.0",         // For maps (order tracking)
    "react-leaflet": "^4.2.0",   // React wrapper for Leaflet
    "date-fns": "^2.30.0",       // Date/time utilities
    "zod": "^3.22.0"             // Schema validation
  }
}
```

---

## Questions for Backend Team

1. Are you planning WebSocket support or should we use polling?
2. What's the acceptable latency for real-time updates?
3. Is file upload (photos for reviews) supported?
4. Do you have a rate limiting strategy?
5. Will payments be handled via third-party (Stripe, PayPal)?
6. What's the max request timeout we should expect?
7. Do you support CORS from all origins or specific domains only?

---

## Conclusion

Implementing these additional APIs will transform Laundrify from a basic ordering system to a modern, user-friendly platform that bridges customers, laundries, and drivers seamlessly. Start with Phase 1 to get the core experience right, then expand based on user feedback.

The suggested priority order maximizes user satisfaction with minimal development effort.
