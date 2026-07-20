// lib/hooks/useAuthApi.ts
"use client";

import { useState } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { AuthResponse, SignupRequest, LoginRequest, DriverRegistration, LaundryRegistration } from "@/lib/types";
import { toast } from "react-toastify";

export function useAuthApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signupCustomer = async (request: SignupRequest): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<AuthResponse>("/api/auth/signup/customer", request);
      const data = response.data;

      // Store tokens and user data
      if (data.token) {
        localStorage.setItem("laundrifyToken", data.token);
        localStorage.setItem(
          "laundrifyUser",
          JSON.stringify({
            userId: data.userId,
            email: data.email,
            name: data.name || data.email,
            role: data.role,
          })
        );
      }

      toast.success("Signup successful!");
      return data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (request: LoginRequest): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<AuthResponse>("/api/auth/login", request);
      const data = response.data;

      // Store tokens and user data
      if (data.token) {
        localStorage.setItem("laundrifyToken", data.token);
        localStorage.setItem(
          "laundrifyUser",
          JSON.stringify({
            userId: data.userId,
            email: data.email,
            name: data.name || data.email,
            role: data.role,
          })
        );
      }

      toast.success("Login successful!");
      return data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signupDriver = async (
    registration: DriverRegistration
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append(
        "data",
        new Blob(
          [
            JSON.stringify({
              firstName: registration.firstName,
              lastName: registration.lastName,
              email: registration.email,
              password: registration.password,
              confirmPassword: registration.confirmPassword,
              phoneNumber: registration.phoneNumber,
              address: registration.address,
              city: registration.city,
              district: registration.district,
              postalCode: registration.postalCode,
              province: registration.province,
              licenseNumber: registration.licenseNumber,
              licenseExpiryDate: registration.licenseExpiryDate,
              vehicleType: registration.vehicleType,
              vehicleModel: registration.vehicleModel,
              vehicleNumber: registration.vehicleNumber,
            }),
          ],
          { type: "application/json" }
        )
      );

      formData.append("selfieImage", registration.selfieImage);
      formData.append("vehicleNumberPlateImage", registration.vehicleNumberPlateImage);

      const response = await api.post(
        "/api/auth/signup/driver",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      toast.success("Driver registration completed!");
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

  const signupLaundry = async (
    registration: LaundryRegistration
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();

      formData.append(
        "data",
        new Blob(
          [
            JSON.stringify({
              email: registration.email,
              password: registration.password,
              confirmPassword: registration.confirmPassword,
              laundryName: registration.laundryName,
              businessRegistrationNumber: registration.businessRegistrationNumber,
              taxId: registration.taxId,
              description: registration.description,
              servicesOffered: registration.servicesOffered,
              openingHours: registration.openingHours,
              closingHours: registration.closingHours,
              ownerFirstName: registration.ownerFirstName,
              ownerLastName: registration.ownerLastName,
              ownerEmail: registration.ownerEmail,
              address: registration.address,
              city: registration.city,
              district: registration.district,
              postalCode: registration.postalCode,
              province: registration.province,
              contactNumber: registration.contactNumber,
            }),
          ],
          { type: "application/json" }
        )
      );

      if (registration.logo) {
        formData.append("logo", registration.logo);
      }
      if (registration.shopImage) {
        formData.append("shopImage", registration.shopImage);
      }

      if (registration.additionalImage1) {
        formData.append("additionalImage1", registration.additionalImage1);
      }
      if (registration.additionalImage2) {
        formData.append("additionalImage2", registration.additionalImage2);
      }

      const response = await api.post("/api/auth/signup/laundry", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Laundry registration completed!");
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

  const logout = () => {
    localStorage.removeItem("laundrifyToken");
    localStorage.removeItem("laundrifyUser");
    toast.success("Logged out successfully!");
  };

  return {
    signupCustomer,
    signupDriver,
    signupLaundry,
    login,
    logout,
    loading,
    error,
  };
}
