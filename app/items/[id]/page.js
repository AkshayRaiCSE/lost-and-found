"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useItems } from "../../../context/ItemsContext";
import Button from "../../../components/Button";
import { categoryLabel } from "../../../lib/categories";

export default function ItemPage() {
  const { id } = useParams();
  const router = useRouter();
  const { items, loading, markReturned, deleteItem } = useItems();
  const [error, setError] = useState("");

  const item = items.find((i) => i.id === id);

  async function handleReturned() {
    try {
      await markReturned(id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this item?")) return;
    try {
      await deleteItem(id);
      router.push("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading item...</p>;
  if (!item) {
    return (
      <p>
        Item not found. <Link href="/" className="underline">Back to home</Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded bg-white p-4 shadow">
      <img src={item.image} alt={item.title} className="w-full rounded" />
      <h1 className="mt-3 text-2xl font-bold">{item.title}</h1>
      <p className="text-sm text-gray-600">{categoryLabel(item.category)}</p>
      <p>{item.type === "lost" ? "Lost" : "Found"} at {item.place} on {new Date(item.date).toLocaleDateString()}</p>
      {item.details && <p className="mt-2">{item.details}</p>}
      <p className="mt-2 font-semibold">Contact: {item.contact}</p>
      {item.returned && <p className="mt-2 font-bold text-green-700">This item has been returned.</p>}
      {error && <p className="mt-2 text-red-600">{error}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {!item.returned && <Button color="green" onClick={handleReturned}>Mark as returned</Button>}
        <Button color="red" onClick={handleDelete}>Delete</Button>
        <Link href="/" className="rounded border border-gray-400 px-4 py-2 font-semibold">Back</Link>
      </div>
    </div>
  );
}
