"use client";

import SignupCard from "@/features/auth/signup/ui/SignupCard";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";

export default function SignupPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background overflow-x-clip">
      <Navbar />
      <main className="flex-1 flex flex-col w-full items-center justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <SignupCard />
      </main>
      <Footer />
    </div>
  );
}
