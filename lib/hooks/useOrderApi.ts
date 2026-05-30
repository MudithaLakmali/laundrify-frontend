// lib/hooks/useOrderApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { Order, CreateOrderRequest, PaymentResponse, PaymentInitiation, PaginatedResponse } from "@/lib/types";
import { toast } from "react-toastify";

export function useOrderApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<Order>("/api/orders", request);
      toast.success("Order created successfully!");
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

  const getOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<Order>(`/api/orders/${orderId}`);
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

  const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<PaginatedResponse<Order> | Order[]>(`/api/orders`, {
        params: { userId: customerId },
      });

      if (Array.isArray(response.data)) {
        return response.data;
      }
      return response.data.content || [];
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
      const response = await api.get<PaginatedResponse<Order> | Order[]>(`/api/orders`, {
        params: { laundryId },
      });

      if (Array.isArray(response.data)) {
        return response.data;
      }
      return response.data.content || [];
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
      const response = await api.get<PaginatedResponse<Order> | Order[]>(`/api/orders`, {
        params: { driverId },
      });

      if (Array.isArray(response.data)) {
        return response.data;
      }
      return response.data.content || [];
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
      const response = await api.put<Order>(`/api/orders/${orderId}/status`, {
        status,
      });
      toast.success("Order updated successfully!");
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

  const cancelOrder = async (orderId: string): Promise<Order> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<Order>(`/api/orders/${orderId}/status`, {
        status: "CANCELLED",
      });
      toast.success("Order cancelled!");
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

  const initiatePayment = async (
    payment: PaymentInitiation
  ): Promise<PaymentResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<PaymentResponse>(
        `/api/payments`,
        payment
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
      const response = await api.post(
        `/api/payments/callback`,
        { paymentId }
      );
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
