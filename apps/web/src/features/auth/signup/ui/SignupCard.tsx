"use client";

import SignupInfoPanel from "../components/ui/SignupInfoPanel";
import SignUpForm from "../components/ui/SignupForm";

export default function SignupCard() {
  return (
    <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-sm siklo-surface-elevated md:grid-cols-12">
      <SignupInfoPanel />
      <SignUpForm />
    </div>
  );
}
