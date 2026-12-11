"use client";

import ForgotPasswordCard from "@/features/auth/forgot-password/ui/ForgotPasswordCard";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background overflow-x-clip">
      <Navbar />
      <main className="flex-1 flex flex-col w-full items-center justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <ForgotPasswordCard />
      </main>
      <Footer />
    </div>
  );
}
