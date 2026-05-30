"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getDashboardPathByRole } from "@/lib/auth";
import { UserRole } from "@/lib/types";

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isHydrated) {
      return;
    }

    if (!auth.isAuthenticated || !auth.user) {
      router.replace("/login");
      return;
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(auth.user.role)) {
      router.replace(getDashboardPathByRole(auth.user.role));
    }
  }, [auth.isHydrated, auth.isAuthenticated, auth.user, allowedRoles, router]);

  return {
    ...auth,
    isAuthorized:
      !!auth.user &&
      (allowedRoles == null || allowedRoles.length === 0 || allowedRoles.includes(auth.user.role)),
  };
}
