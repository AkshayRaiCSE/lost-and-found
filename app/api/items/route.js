import { randomUUID } from "crypto";
import { readItems, updateItems } from "../../../lib/store";

export const dynamic = "force-dynamic";

const clean = (value, max) => String(value ?? "").trim().slice(0, max);
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function GET() {
  return Response.json(await readItems());
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request.");

  const item = {
    id: randomUUID(),
    type: body.type === "found" ? "found" : "lost",
    title: clean(body.title, 80),
    place: clean(body.place, 80),
    contact: clean(body.contact, 80),
    details: clean(body.details, 300),
    image: String(body.image ?? ""),
    returned: false,
    date: new Date().toISOString(),
  };

  if (!item.title || !item.place || !item.contact)
    return fail("Add the item name, place and contact.");
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(item.image) || item.image.length > 1_500_000)
    return fail("Add a photo under 1 MB.");

  await updateItems((items) => [item, ...items]);
  return Response.json(item, { status: 201 });
}

export async function PATCH(request) {
  const body = await request.json().catch(() => null);
  if (!body?.id) return fail("Missing item id.");
  await updateItems((items) =>
    items.map((i) => (i.id === body.id ? { ...i, returned: true } : i))
  );
  return Response.json({ ok: true });
}
