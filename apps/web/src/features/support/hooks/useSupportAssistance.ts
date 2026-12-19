"use client";

import { useMemo, useState } from "react";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { helpCategories } from "@/features/help-support/constants/help.constants";
import { searchHelpFaq } from "@/features/help-support/utils/help.utils";
import type {
  SupportFilterCategory,
  SupportSection,
} from "../types/support.types";

export function useSupportAssistance() {
  const { data: user } = useGetCurrentName();
  const [activeSection, setActiveSection] =
    useState<SupportSection>("concerns");
  const [activeCategory, setActiveCategory] =
    useState<SupportFilterCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConcerns = useMemo(
    () =>
      searchHelpFaq(helpCategories, searchQuery, activeCategory).map(
        (result) => result.item,
      ),
    [activeCategory, searchQuery],
  );

  return {
    activeSection,
    setActiveSection,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    filteredConcerns,
    userEmail: user?.email,
  };
}
