"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/shared/lib/axios";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { SigninFormData, signinSchema } from "../types/signin.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

const initialData: SigninFormData = {
  email: "",
  password: "",
};

export function useSignin() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: initialData,
  });

  const router = useRouter();
  const queryClient = useQueryClient();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const onSubmit = async (data: SigninFormData) => {
    try {
      await api.post("/auth/signin", data);
      queryClient.clear();
      reset();
      toast.success("Sign in success! Redirecting to dashboard...");
      setIsRedirecting(true);
      redirectTimerRef.current = setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    } catch (err: unknown) {
      setIsRedirecting(false);
      toast.error(getApiErrorMessage(err, "Failed to sign in"));
    }
  };

  return {
    register,
    errors,
    isRedirecting,
    isSubmitting,
    showPassword,
    setShowPassword,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(onSubmit, (formErrors) => {
        const firstKey = Object.keys(formErrors)[0] as keyof typeof formErrors;
        const errorMsg =
          formErrors[firstKey]?.message ||
          "Please fill in all required fields.";
        toast.error(errorMsg);
      })(e),
  };
}
