import { randomUUID } from "crypto";
import { readItems, updateItems } from "../../../lib/store";
import { normalizeCategory } from "../../../lib/categories";

export const dynamic = "force-dynamic";

const clean = (value, max) => String(value ?? "").trim().slice(0, max);

// READ all items
export async function GET() {
  return Response.json(await readItems());
}

// CREATE an item
export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });

  const item = {
    id: randomUUID(),
    type: body.type === "found" ? "found" : "lost",
    category: normalizeCategory(body.category),
    title: clean(body.title, 80),
    place: clean(body.place, 80),
    contact: clean(body.contact, 80),
    details: clean(body.details, 300),
    image: String(body.image ?? ""),
    returned: false,
    date: new Date().toISOString(),
  };

  if (!item.title || !item.place || !item.contact) {
    return Response.json({ error: "Add the item name, place and contact." }, { status: 400 });
  }
  if (!item.image.startsWith("data:image/jpeg;base64,") || item.image.length > 1500000) {
    return Response.json({ error: "Add a photo under 1 MB." }, { status: 400 });
  }

  await updateItems((items) => [item, ...items]);
  return Response.json(item, { status: 201 });
}
