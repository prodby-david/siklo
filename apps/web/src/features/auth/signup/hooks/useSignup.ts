"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/shared/lib/axios";
import { type SignupFormData, signupSchema } from "../types/signup.types";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

export default function useSignup() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      acceptedPolicies: false,
    },
  });

  const router = useRouter();
  const queryClient = useQueryClient();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const onSubmit = async (data: SignupFormData) => {
    const { confirmPassword, ...updatedData } = data;
    void confirmPassword;

    try {
      await api.post("/users", updatedData);
      queryClient.clear();
      reset();
      toast.success("Welcome to Siklo! Redirecting to your dashboard...");
      setIsRedirecting(true);
      redirectTimerRef.current = setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err: unknown) {
      setIsRedirecting(false);
      toast.error(getApiErrorMessage(err, "Signup failed"));
    }
  };

  return {
    register,
    errors,
    isSubmitting,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(onSubmit, (formErrors) => {
        const firstKey = Object.keys(formErrors)[0] as keyof typeof formErrors;
        const errorMsg =
          formErrors[firstKey]?.message ||
          "Please fill in all required fields.";
        toast.error(errorMsg);
      })(e),
    isRedirecting,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
  };
}
