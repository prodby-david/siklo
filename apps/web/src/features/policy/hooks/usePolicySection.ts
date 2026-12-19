"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import type { PolicyTab } from "../types/policy.types";
import { privacySections } from "../constants/policy.constants";
import { termsSections } from "../constants/terms.constants";
import { scrollToSection } from "../utils/policy.utils";

export function usePolicySection() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab");
  const activeTab: PolicyTab = tabParam === "terms" ? "terms" : "privacy";

  const [selectedSectionId, setSelectedSectionId] = useState("");

  const sections = activeTab === "privacy" ? privacySections : termsSections;
  const activeSection = selectedSectionId || (sections[0]?.id ?? "");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setSelectedSectionId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-10% 0px -70% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  const handleTabChange = (tab: PolicyTab) => {
    setSelectedSectionId("");
    router.replace(`/policy?tab=${tab}`, { scroll: false });
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/policy?tab=${activeTab}`;
    if (!navigator.clipboard?.writeText) {
      toast.error("Clipboard access is unavailable in this browser.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link to clipboard.");
    }
  };

  const handleSectionClick = (id: string) => {
    scrollToSection(id);
    setSelectedSectionId(id);
  };

  return {
    activeTab,
    activeSection,
    sections,
    handleTabChange,
    handleShare,
    handleSectionClick,
  };
}
