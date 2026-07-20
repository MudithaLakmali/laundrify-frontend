// lib/hooks/useAdminApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { AdminRegistrationsResponse, AdminModerationLaundry, AdminModerationDriver } from "@/lib/types";
import { toast } from "react-toastify";

export function useAdminApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Get all pending registrations (unverified laundries and drivers)
  const getPendingRegistrations = async (): Promise<AdminRegistrationsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<AdminRegistrationsResponse>("/api/admin/registrations");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Failed to load registration requests: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 2. Approve Laundry
  const approveLaundry = async (laundryId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/laundries/${laundryId}/approve`);
      toast.success("Laundry registration approved!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Approval failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 3. Reject Laundry
  const rejectLaundry = async (laundryId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/laundries/${laundryId}/reject`);
      toast.success("Laundry registration rejected and deleted");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Rejection failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 4. Approve Driver
  const approveDriver = async (driverId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/drivers/${driverId}/approve`);
      toast.success("Driver registration approved!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Approval failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 5. Reject Driver
  const rejectDriver = async (driverId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/drivers/${driverId}/reject`);
      toast.success("Driver registration rejected and deleted");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Rejection failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 6. Get all Laundries for Moderation
  const getLaundriesModeration = async (): Promise<AdminModerationLaundry[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<AdminModerationLaundry[]>("/api/admin/laundries");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Failed to load laundries moderation list: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 7. Get all Drivers for Moderation
  const getDriversModeration = async (): Promise<AdminModerationDriver[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<AdminModerationDriver[]>("/api/admin/drivers");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Failed to load drivers moderation list: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 8. Ban Laundry
  const banLaundry = async (laundryId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/laundries/${laundryId}/ban`);
      toast.success("Laundry banned successfully!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Banning laundry failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 9. Unban Laundry
  const unbanLaundry = async (laundryId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/laundries/${laundryId}/unban`);
      toast.success("Laundry unbanned successfully!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Unbanning laundry failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 10. Ban Driver
  const banDriver = async (driverId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/drivers/${driverId}/ban`);
      toast.success("Driver banned successfully!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Banning driver failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 11. Unban Driver
  const unbanDriver = async (driverId: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/api/admin/drivers/${driverId}/unban`);
      toast.success("Driver unbanned successfully!");
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error("Unbanning driver failed: " + errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    getPendingRegistrations,
    approveLaundry,
    rejectLaundry,
    approveDriver,
    rejectDriver,
    getLaundriesModeration,
    getDriversModeration,
    banLaundry,
    unbanLaundry,
    banDriver,
    unbanDriver,
    loading,
    error,
  };
}
