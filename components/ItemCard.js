import Link from "next/link";
import { categoryLabel } from "../lib/categories";

export default function ItemCard({ item }) {
  const { id, title, place, type, returned, image, category } = item;
  return (
    <Link href={`/items/${id}`} className="block overflow-hidden rounded bg-white shadow">
      <img src={image} alt={title} className="h-48 w-full object-cover" />
      <div className="p-3">
        <span className={`rounded px-2 py-1 text-sm font-semibold ${returned ? "bg-green-200" : type === "lost" ? "bg-red-200" : "bg-yellow-200"}`}>
          {returned ? "Returned" : type === "lost" ? "Lost" : "Found"}
        </span>
        <span className="ml-2 rounded bg-gray-200 px-2 py-1 text-sm">{categoryLabel(category)}</span>
        <h3 className="mt-2 text-lg font-bold">{title}</h3>
        <p>{place}</p>
      </div>
    </Link>
  );
}
