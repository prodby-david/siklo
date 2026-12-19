"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";

export function useAuthGuard() {
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useGetCurrentName();

  const isUnauthorized =
    isError && axios.isAxiosError(error) && error.response?.status === 401;

  useEffect(() => {
    if (isUnauthorized) {
      router.replace("/signin");
    }
  }, [isUnauthorized, router]);

  return {
    isAuthenticated: Boolean(data),
    isPending,
    isError,
    isUnauthorized,
    refetch,
  };
}
