"use client";
import { createContext, useContext, useEffect, useState } from "react";

const ItemsContext = createContext();

// Small helper: calls the API and throws an error if it fails
async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export function ItemsProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadItems() {
      try {
        setItems(await api("/api/items"));
      } catch {
        setError("Couldn't load items. Refresh the page.");
      } finally {
        setLoading(false);
      }
    }
    loadItems();
  }, []);

  async function addItem(newItem) {
    const saved = await api("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newItem),
    });
    setItems([saved, ...items]);
  }

  async function markReturned(id) {
    await api(`/api/items/${id}`, { method: "PATCH" });
    setItems(items.map((item) => (item.id === id ? { ...item, returned: true } : item)));
  }

  async function deleteItem(id) {
    await api(`/api/items/${id}`, { method: "DELETE" });
    setItems(items.filter((item) => item.id !== id));
  }

  return (
    <ItemsContext.Provider value={{ items, loading, error, addItem, markReturned, deleteItem }}>
      {children}
    </ItemsContext.Provider>
  );
}

export function useItems() {
  return useContext(ItemsContext);
}
