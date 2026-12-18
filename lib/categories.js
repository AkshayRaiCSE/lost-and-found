// One list of categories, used by the form, the AI, the API and the filters.
export const CATEGORIES = [
  { id: "electronics", label: "Electronics & Gadgets" },
  { id: "bags", label: "Bags & Wallets" },
  { id: "keys", label: "Keys" },
  { id: "documents", label: "IDs, Cards & Documents" },
  { id: "clothing", label: "Clothing & Accessories" },
  { id: "books", label: "Books & Stationery" },
  { id: "other", label: "Other" },
];

export const categoryIds = CATEGORIES.map((c) => c.id);

// Old items saved before categories existed count as "other"
export const normalizeCategory = (id) => (categoryIds.includes(id) ? id : "other");

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === normalizeCategory(id)).label;
