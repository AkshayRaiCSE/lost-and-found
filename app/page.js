"use client";
import { useState } from "react";
import { useItems } from "../context/ItemsContext";
import ItemCard from "../components/ItemCard";
import Button from "../components/Button";
import { CATEGORIES, normalizeCategory } from "../lib/categories";

export default function Home() {
  const { items, loading, error } = useItems();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [category, setCategory] = useState("all");

  const shownItems = items.filter((item) => {
    const matchesType = filter === "all" || item.type === filter;
    const matchesCategory = category === "all" || normalizeCategory(item.category) === category;
    const text = (item.title + " " + item.place).toLowerCase();
    return matchesType && matchesCategory && text.includes(search.toLowerCase());
  });

  return (
    <div>
      <h1 className="text-3xl font-bold">Lost and Found</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by item or place"
          aria-label="Search"
          className="flex-1 rounded border border-gray-400 bg-white p-2"
        />
        {["all", "lost", "found"].map((type) => (
          <Button key={type} color={filter === type ? "blue" : "gray"} onClick={() => setFilter(type)}>
            {type}
          </Button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Categories">
        {[{ id: "all", label: "All categories" }, ...CATEGORIES].map((c) => (
          <Button key={c.id} color={category === c.id ? "blue" : "gray"} onClick={() => setCategory(c.id)}>
            {c.label}
          </Button>
        ))}
      </div>

      {loading && <p className="mt-6">Loading items...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}
      {!loading && !error && shownItems.length === 0 && (
        <p className="mt-6">No items found. Post one or change your search.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shownItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
