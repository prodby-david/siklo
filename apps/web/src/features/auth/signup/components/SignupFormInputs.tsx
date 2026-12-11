"use client";

import { User, Mail, Lock, Phone } from "lucide-react";
import useSignup from "../hooks/useSignup";
import {
  Input,
  PasswordInput,
  ContactNumberInput,
} from "@/shared/components/inputs";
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

        <SubmitButton
          isSubmitting={isSubmitting}
          text="Create Account"
          isRedirecting={isRedirecting}
        />
      </form>
  );
}
