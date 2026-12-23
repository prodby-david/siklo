"use client";

import Link from "next/link";
import { User, Mail, Lock, Phone } from "lucide-react";
import useSignup from "../hooks/useSignup";
import {
  Input,
  PasswordInput,
  ContactNumberInput,
} from "@/shared/components/inputs";
import FormFieldError from "@/shared/components/feedback/FormFieldError";
import SubmitButton from "./buttons/SubmitButton";

export default function SignupFormInputs() {
  const {
    register,
    errors,
    isSubmitting,
    handleSubmit,
    isRedirecting,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
  } = useSignup();

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="name"
          labelText="Full Name"
          placeholder="Juan Dela Cruz"
          register={register}
          errors={errors}
          icon={<User className="h-4 w-4" />}
          type="text"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <Input
            label="email"
            labelText="Email"
            placeholder="example@email.com"
            register={register}
            errors={errors}
            icon={<Mail className="h-4 w-4" />}
            type="email"
          />

          <ContactNumberInput
            label="contactNumber"
            labelText="Contact Number"
            placeholder="09123456789"
            maxLength={11}
            register={register}
            errors={errors}
            icon={<Phone className="h-4 w-4" />}
            type="tel"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <PasswordInput
            label="password"
            labelText="Password"
            placeholder="Enter your password"
            register={register}
            errors={errors}
            icon={<Lock className="h-4 w-4" />}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
          />

          <PasswordInput
            label="confirmPassword"
            labelText="Confirm Password"
            placeholder="Confirm your password"
            register={register}
            errors={errors}
            icon={<Lock className="h-4 w-4" />}
            showPassword={showConfirmPassword}
            setShowPassword={setShowConfirmPassword}
          />
        </div>

        <div className="flex flex-col gap-1.5 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-neutral-subtext sm:text-[13px]">
            <input
              type="checkbox"
              aria-invalid={Boolean(errors.acceptedPolicies)}
              {...register("acceptedPolicies")}
              className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border border-neutral-border accent-brand-accent"
            />
            <span>
              I am at least 18 years old and agree to the{" "}
              <Link
                href="/policy?tab=terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-accent hover:text-brand-accent-hover hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/policy?tab=privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-accent hover:text-brand-accent-hover hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <FormFieldError message={errors.acceptedPolicies?.message} />
        </div>

        <SubmitButton
          isSubmitting={isSubmitting}
          text="Create Account"
          isRedirecting={isRedirecting}
        />
      </form>
  );
}
