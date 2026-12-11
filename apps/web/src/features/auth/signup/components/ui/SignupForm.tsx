import Link from "next/link";
import SignupFormInputs from "@/features/auth/signup/components/SignupFormInputs";

export default function SignUpForm() {
  return (
    <div className="flex w-full min-w-0 flex-col justify-center gap-7 bg-card p-6 sm:p-10 md:col-span-7 lg:p-12">
      <div className="flex flex-col gap-2 text-left">
        <h1 className="text-3xl sm:text-[2rem] siklo-display text-foreground">
          Create your Account
        </h1>
        <p className="text-sm sm:text-[15px] text-neutral-subtext leading-relaxed max-w-[42ch] text-pretty">
          Create your account to join or organize a savings circle.
        </p>
      </div>

      <SignupFormInputs />

      <div className="border-t border-neutral-border/80 pt-5 text-center sm:text-left">
        <p className="text-sm text-neutral-subtext">
          Already have an account?{" "}
          <Link
            href="/signin"
            className="font-bold text-brand-accent hover:text-brand-accent-hover transition-colors hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
