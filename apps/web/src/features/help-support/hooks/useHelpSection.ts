"use client";

import { useMemo, useState } from "react";
import { helpCategories } from "../constants/help.constants";
import type { HelpCategoryId } from "../types/help.types";
import { searchHelpFaq } from "../utils/help.utils";

export function useHelpSection() {
  const [activeCategoryId, setActiveCategoryId] =
    useState<HelpCategoryId>("getting-started");
  const [searchQuery, setSearchQuery] = useState("");

  const searchResults = useMemo(
    () => searchHelpFaq(helpCategories, searchQuery),
    [searchQuery],
  );
  const isSearching = searchQuery.trim().length > 0;

  const currentCategory = useMemo(
    () => helpCategories.find((c) => c.id === activeCategoryId),
    [activeCategoryId],
  );
  const currentFaqs = currentCategory ? currentCategory.items : [];

  return {
    activeCategoryId,
    setActiveCategoryId,
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    currentCategory,
    currentFaqs,
    helpCategories,
  };
}
