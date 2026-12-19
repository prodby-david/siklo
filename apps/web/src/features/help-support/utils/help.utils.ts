import type { HelpCategory, HelpCategoryId, HelpFaqItem } from "../types/help.types";

export type FilteredFaqResult = {
  categoryName: string;
  categoryId: HelpCategoryId;
  item: HelpFaqItem;
};

export function searchHelpFaq(
  categories: HelpCategory[],
  query: string,
  categoryId: HelpCategoryId | "all" = "all",
): FilteredFaqResult[] {
  const normalizedQuery = query.trim().toLowerCase();
  const scopedCategories =
    categoryId === "all"
      ? categories
      : categories.filter((category) => category.id === categoryId);

  const results: FilteredFaqResult[] = [];

  for (const category of scopedCategories) {
    for (const item of category.items) {
      if (
        !normalizedQuery ||
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery) ||
        item.actionHint?.toLowerCase().includes(normalizedQuery)
      ) {
        results.push({
          categoryName: category.name,
          categoryId: category.id,
          item,
        });
      }
    }
  }

  return results;
}
