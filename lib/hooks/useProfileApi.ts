// lib/hooks/useProfileApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { User, DriverProfile, LaundryProfile } from "@/lib/types";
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
      const response = await api.get<DriverProfile>(`/api/driver/${userId}`);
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
      const response = await api.get<DriverProfile>(`/api/driver/id/${driverId}`);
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
      const response = await api.get<LaundryProfile>(`/api/ratings/laundries/${laundryId}`);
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

  const getAllLaundries = async (locationParams?: { city?: string; district?: string; province?: string }): Promise<LaundryProfile[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<{ laundries: LaundryProfile[] }>("/api/ratings/laundries/nearby", {
        params: {
          city: locationParams?.city || "Colombo",
          district: locationParams?.district,
          province: locationParams?.province,
        },
      });
      if (Array.isArray(response.data?.laundries)) {
        return response.data.laundries;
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

  const searchLaundries = async (query?: string, location?: string): Promise<LaundryProfile[]> => {
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, string> = {};
      if (query) params.query = query;
      if (location) params.location = location;

      const response = await api.get<{ laundries: LaundryProfile[] }>(
        `/api/ratings/laundries/search`,
        { params }
      );
      return Array.isArray(response.data?.laundries) ? response.data.laundries : [];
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
