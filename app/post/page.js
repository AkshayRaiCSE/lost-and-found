"use client";
import { useRouter } from "next/navigation";
import { useItems } from "../../context/ItemsContext";
import ItemForm from "../../components/ItemForm";

export default function PostPage() {
  const { addItem } = useItems();
  const router = useRouter();

  async function handleSubmit(newItem) {
    await addItem(newItem);
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-3xl font-bold">Post an item</h1>
      <ItemForm onSubmit={handleSubmit} />
    </div>
  );
}
