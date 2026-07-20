// lib/hooks/useApiCall.ts
"use client";

import { useState, useCallback } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { toast } from "react-toastify";

export interface UseApiOptions {
  showErrorToast?: boolean;
  showSuccessToast?: boolean;
}

export interface UseApiCallResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: () => Promise<T>;
}

/**
 * Generic hook for making API calls
 * @param endpoint - API endpoint path
 * @param method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param payload - Request data
 * @param options - Configuration options
 */
export function useApiCall<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" = "GET",
  payload?: any,
  options: UseApiOptions = { showErrorToast: true, showSuccessToast: false }
): UseApiCallResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (): Promise<T> => {
    setLoading(true);
    setError(null);

    try {
      let response;

      switch (method) {
        case "POST":
          response = await api.post(endpoint, payload);
          break;
        case "PUT":
          response = await api.put(endpoint, payload);
          break;
        case "DELETE":
          response = await api.delete(endpoint);
          break;
        case "PATCH":
          response = await api.patch(endpoint, payload);
          break;
        case "GET":
        default:
          response = await api.get(endpoint);
      }

      setData(response.data);

      if (options.showSuccessToast) {
        toast.success(response.data?.message || "Success!");
      }

      return response.data;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);

      if (options.showErrorToast) {
        toast.error(errorMessage);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, method, payload, options]);

  return { data, loading, error, execute };
}
