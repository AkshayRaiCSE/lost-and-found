import { updateItems } from "../../../../lib/store";

// UPDATE: mark an item as returned
export async function PATCH(request, { params }) {
  const { id } = await params;
  await updateItems((items) =>
    items.map((item) => (item.id === id ? { ...item, returned: true } : item))
  );
  return Response.json({ ok: true });
}

// DELETE an item
export async function DELETE(request, { params }) {
  const { id } = await params;
  await updateItems((items) => items.filter((item) => item.id !== id));
  return Response.json({ ok: true });
}
