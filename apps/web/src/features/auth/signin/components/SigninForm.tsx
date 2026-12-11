"use client";

import Link from "next/link";
import { Mail, Lock } from "lucide-react";
import { useSignin } from "../hooks/useSignin";
import { Input, PasswordInput } from "@/shared/components/inputs";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";

export default function SigninForm() {
  const {
    register,
    errors,
    isSubmitting,
    handleSubmit,
    isRedirecting,
    showPassword,
    setShowPassword,
  } = useSignin();

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          label="email"
          labelText="Email Address"
          placeholder="juan@example.com"
          register={register}
          errors={errors}
          icon={<Mail className="h-4 w-4" />}
          type="email"
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label
              htmlFor="password"
              className="text-[13px] font-semibold tracking-[-0.005em] text-foreground/90"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[13px] font-semibold text-brand-accent hover:text-brand-accent-hover transition-colors hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            label="password"
            labelText=""
            placeholder="Enter your password"
            register={register}
            errors={errors}
            icon={<Lock className="h-4 w-4" />}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
          />
        </div>

        <Button
          type="submit"
          variant="brand"
          size="lg"
          disabled={isSubmitting || isRedirecting}
          className="mt-1 w-full"
        >
          <ActionStateLabel
            state={isSubmitting || isRedirecting ? "loading" : "idle"}
            idleLabel="Sign In"
            loadingLabel={isRedirecting ? "Redirecting..." : "Signing in..."}
          />
        </Button>
      </form>
  );
}
