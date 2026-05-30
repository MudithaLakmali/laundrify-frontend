// lib/hooks/useOrderApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { Order, CreateOrderRequest, PaymentResponse, PaymentInitiation, PaginatedResponse } from "@/lib/types";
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
  pickupTimestamp: number;
  deliveryTimestamp: number;
  createdAt: number;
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
        serviceType: request.items[0]?.service || "STANDARD",
        price: request.items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0),
        pickupTimestamp: new Date(request.pickupDate).getTime(),
        deliveryTimestamp: new Date(request.pickupDate).getTime() + 24 * 60 * 60 * 1000,
      };

      const response = await api.post<BackendOrder>("/api/orders", payload);
      toast.success("Order created successfully!");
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
      const response = await api.get<BackendOrder[]>(`/api/orders`, {
        params: { laundryId },
      });

      if (Array.isArray(response.data)) {
        return response.data.map(mapBackendOrder);
      }
      return [];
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
      const response = await api.get<PaginatedResponse<BackendOrder> | BackendOrder[]>(`/api/orders`, {
        params: { driverId },
      });

      if (Array.isArray(response.data)) {
        return response.data.map(mapBackendOrder);
      }
      return (response.data.content || []).map(mapBackendOrder);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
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

  return {
    createOrder,
    getOrder,
    getCustomerOrders,
    getLaundryOrders,
    getDriverOrders,
    updateOrderStatus,
    cancelOrder,
    initiatePayment,
    confirmPayment,
    loading,
    error,
  };
}
