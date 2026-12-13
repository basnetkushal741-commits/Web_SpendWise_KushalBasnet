// the names must match EXPENSE_CATEGORIES in backend/src/utils/constants.js
export const CATEGORIES = [
  { name: "Food", color: "#FDE68A" },
  { name: "Transport", color: "#BFDBFE" },
  { name: "Bills", color: "#FECACA" },
  { name: "Education", color: "#DDD6FE" },
  { name: "Shopping", color: "#FBCFE8" },
  { name: "Health", color: "#A7F3D0" },
  { name: "Entertainment", color: "#FED7AA" },
  { name: "Other", color: "#E2E8F0" },
];

export const CATEGORY_NAMES = CATEGORIES.map((category) => category.name);

export function categoryColor(name) {
  return CATEGORIES.find((category) => category.name === name)?.color ?? "#E2E8F0";
}
