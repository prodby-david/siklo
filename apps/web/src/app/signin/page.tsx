"use client";

import SigninCard from "@/features/auth/signin/ui/SigninCard";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";

export default function SigninPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background overflow-x-clip">
      <Navbar />
      <main className="flex-1 flex flex-col w-full items-center justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <SigninCard />
      </main>
      <Footer />
    </div>
  );
}
