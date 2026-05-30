// lib/hooks/useProfileApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { User, DriverProfile, LaundryProfile, PaginatedResponse } from "@/lib/types";
import { toast } from "react-toastify";

export function useProfileApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getUserProfile = async (userId: string): Promise<User> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<User>(`/api/user/${userId}`);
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

  const getDriverProfile = async (userId: string): Promise<DriverProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<DriverProfile>(`/api/drivers/${userId}`);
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

  const getDriverProfileById = async (driverId: string): Promise<DriverProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<DriverProfile>(
        `/api/drivers/${driverId}`
      );
      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateDriverProfile = async (
    driverId: string,
    updates: Partial<DriverProfile>
  ): Promise<DriverProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<DriverProfile>(
        `/api/drivers/${driverId}`,
        updates
      );
      toast.success("Profile updated successfully!");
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

  const updateDriverStatus = async (
    driverId: string,
    status: DriverProfile["status"]
  ): Promise<DriverProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.patch<DriverProfile>(
        `/api/drivers/${driverId}/status`,
        { status }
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

  const getLaundryProfile = async (laundryId: string): Promise<LaundryProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<LaundryProfile>(
        `/api/laundries/${laundryId}`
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

  const updateLaundryProfile = async (
    laundryId: string,
    updates: Partial<LaundryProfile>
  ): Promise<LaundryProfile> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put<LaundryProfile>(
        `/api/laundries/${laundryId}`,
        updates
      );
      toast.success("Profile updated successfully!");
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

  const getAllLaundries = async (): Promise<LaundryProfile[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<PaginatedResponse<LaundryProfile> | LaundryProfile[]>("/api/laundries");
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

  const searchLaundries = async (query: string): Promise<LaundryProfile[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<LaundryProfile[]>(
        `/api/laundries`,
        { params: { service: query, city: query, district: query, province: query } }
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    getUserProfile,
    getDriverProfile,
    getDriverProfileById,
    updateDriverProfile,
    updateDriverStatus,
    getLaundryProfile,
    updateLaundryProfile,
    getAllLaundries,
    searchLaundries,
    loading,
    error,
  };
}
