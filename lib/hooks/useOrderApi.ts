// lib/hooks/useOrderApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { Order, CreateOrderRequest, OrderReviewRequest, PaymentResponse, PaymentInitiation, PaginatedResponse } from "@/lib/types";
import { toast } from "react-toastify";

type BackendOrder = {
  id: string;
  userId: string;
  laundryId: string;
  driverId?: string;
  items: string[];
  serviceType: string;
  price: number;
  status: string;
  paymentStatus: string;
  pickupAddress?: string;
  pickupCity?: string;
  pickupDistrict?: string;
  customerName?: string;
  customerPhone?: string;
  laundryName?: string;
  laundryAddress?: string;
  driverName?: string;
  weight?: number;
  laundryPrice?: number;
  deliveryFee?: number;
  reviewNotes?: string;
  bankReceiptName?: string;
  paymentNotes?: string;
  receiptImagePath?: string;
  laundryRating?: number;
  laundryReview?: string;
  reviewImagePath?: string;
  driverRating?: number;
  driverReview?: string;
  pickupTimestamp: number;
  deliveryTimestamp: number;
  createdAt: number;
  updatedAt?: number;
};

const mapBackendOrder = (o: BackendOrder): Order => ({
  orderId: o.id,
  customerId: o.userId,
  laundryId: o.laundryId,
  driverId: o.driverId,
  status: (o.status as Order["status"]) || "PENDING",
  totalPrice: o.price,
  estimatedCost: o.price,
  items: (o.items || []).map((item) => ({ service: item, quantity: 1 })),
  createdAt: new Date(o.createdAt).toISOString(),
  estimatedDelivery: o.deliveryTimestamp ? new Date(o.deliveryTimestamp).toISOString() : undefined,
  paymentStatus: (o.paymentStatus as Order["paymentStatus"]) || "PENDING",
  serviceType: o.serviceType,
  // Pickup location
  pickupAddress: o.pickupAddress,
  pickupCity: o.pickupCity,
  pickupDistrict: o.pickupDistrict,
  // Denormalized info
  customerName: o.customerName,
  customerPhone: o.customerPhone,
  laundryName: o.laundryName,
  laundryAddress: o.laundryAddress,
  driverName: o.driverName,
  // Review fields
  weight: o.weight,
  laundryPrice: o.laundryPrice,
  deliveryFee: o.deliveryFee,
  reviewNotes: o.reviewNotes,
  // Extended payment & return delivery lifecycle fields
  bankReceiptName: o.bankReceiptName,
  paymentNotes: o.paymentNotes,
  receiptImagePath: o.receiptImagePath,
  // Customer review & rating fields
  laundryRating: o.laundryRating,
  laundryReview: o.laundryReview,
  reviewImagePath: o.reviewImagePath,
  // Driver review & rating fields
  driverRating: o.driverRating,
  driverReview: o.driverReview,
});

export function useOrderApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const payload = {
        userId: request.userId,
        laundryId: request.laundryId,
        items: request.items.map((i) => i.service || i.description || "Laundry Item"),
        serviceType: request.serviceType || request.items[0]?.service || "STANDARD",
        price: request.items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0),
        pickupTimestamp: new Date(request.pickupDate).getTime(),
        deliveryTimestamp: new Date(request.pickupDate).getTime() + 24 * 60 * 60 * 1000,
        pickupAddress: request.pickupAddress,
        pickupCity: request.pickupCity,
        pickupDistrict: request.pickupDistrict,
      };

      const response = await api.post<BackendOrder>("/api/orders", payload);
      toast.success("Order placed successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<BackendOrder>(`/api/orders/${orderId}`);
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<BackendOrder[]>(`/api/orders/user/${customerId}`);
      return (response.data || []).map(mapBackendOrder);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getLaundryOrders = async (laundryId: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<BackendOrder[]>(`/api/orders/laundry/${laundryId}`);
      return (response.data || []).map(mapBackendOrder);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getDriverOrders = async (driverId: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<BackendOrder[]>(`/api/orders/driver/${driverId}`);
      return (response.data || []).map(mapBackendOrder);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Laundry accepts a pending order */
  const acceptOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/accept`);
      toast.success("Order accepted!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Laundry rejects a pending order */
  const rejectOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/reject`);
      toast.success("Order rejected");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Get available (ACCEPTED) orders for a driver based on location */
  const getAvailableOrders = async (city?: string, district?: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, string> = {};
      if (city) params.city = city;
      if (district) params.district = district;

      const response = await api.get<BackendOrder[]>("/api/orders/available", { params });
      return (response.data || []).map(mapBackendOrder);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Driver claims a delivery job */
  const assignDriverToOrder = async (orderId: string, driverId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/assign-driver`, null, {
        params: { driverId },
      });
      toast.success("Delivery accepted!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Driver marks order as picked up from customer */
  const markPickedUp = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/pickup`);
      toast.success("Order marked as picked up!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Driver marks order as delivered to laundry */
  const markDelivered = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/deliver`);
      toast.success("Order marked as delivered!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /** Laundry reviews the delivered order — sets weight, price, delivery fee */
  const reviewOrder = async (orderId: string, review: OrderReviewRequest): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/review`, review);
      toast.success("Order reviewed and priced!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: Order["status"]
  ): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/status`, null, {
        params: { status },
      });
      toast.success("Order updated successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/status`, null, {
        params: { status: "CANCELLED" },
      });
      toast.success("Order cancelled!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const initiatePayment = async (
    payment: PaymentInitiation
  ): Promise<PaymentResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<PaymentResponse>(
        `/api/orders/${payment.orderId}/pay`,
        { amount: payment.amount, method: payment.method, currency: payment.currency }
      );
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async (paymentId: string): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post(`/api/orders/payments/confirm`, null, { params: { paymentId } });
      toast.success("Payment confirmed!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const completeService = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/complete-service`);
      toast.success("Laundry service marked as completed!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadReceipt = async (orderId: string, bankReceiptName: string, paymentNotes: string, receiptImage?: File): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("bankReceiptName", bankReceiptName);
      if (paymentNotes) formData.append("paymentNotes", paymentNotes);
      if (receiptImage) formData.append("receiptImage", receiptImage);

      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/upload-receipt`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Payment receipt uploaded successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const confirmPaymentReceipt = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/confirm-payment-receipt`);
      toast.success("Payment receipt confirmed successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deliverToCustomer = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/deliver-to-customer`);
      toast.success("Order marked as delivered to customer!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const rateLaundry = async (orderId: string, rating: number, reviewText: string, reviewImage?: File): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("rating", rating.toString());
      formData.append("reviewText", reviewText);
      if (reviewImage) {
        formData.append("reviewImage", reviewImage);
      }

      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/rate-laundry`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Review and rating submitted successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const rateDriver = async (orderId: string, driverRating: number, driverReviewText: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<BackendOrder>(`/api/orders/${orderId}/rate-driver`, null, {
        params: { driverRating, driverReviewText },
      });
      toast.success("Driver rating submitted successfully!");
      return mapBackendOrder(response.data);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createOrder,
    getOrder,
    getCustomerOrders,
    getLaundryOrders,
    getDriverOrders,
    acceptOrder,
    rejectOrder,
    getAvailableOrders,
    assignDriverToOrder,
    markPickedUp,
    markDelivered,
    reviewOrder,
    updateOrderStatus,
    cancelOrder,
    initiatePayment,
    confirmPayment,
    completeService,
    uploadReceipt,
    confirmPaymentReceipt,
    deliverToCustomer,
    rateLaundry,
    rateDriver,
    loading,
    error,
  };
}
