"use client";
import { useEffect, useState } from "react";

// Shrinks the photo in the browser so uploads stay small.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error();
      setItems(await res.json());
    } catch {
      setError("Couldn't load items. Refresh the page.");
    }
  }

  useEffect(() => { load(); }, []);

  async function pickImage(e) {
    const file = e.target.files[0];
    setError("");
    setImage("");
    if (!file) return;
    try {
      setImage(await shrink(file));
    } catch {
      setError("That file couldn't be read. Try a JPG or PNG.");
    }
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    if (!image) return setError("Add a photo of the item.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), image }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      form.reset();
      setImage("");
      await load();
    } catch (err) {
      setError(err.message || "Couldn't post the item. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function markReturned(id) {
    if (!confirm("Has this item been returned to its owner?")) return;
    const res = await fetch("/api/items", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) return setError("Couldn't update the item. Try again.");
    await load();
  }

  const shown = items.filter(
    (i) =>
      (filter === "all" || i.type === filter) &&
      `${i.title} ${i.place} ${i.details}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <h1 className="text-4xl font-black sm:text-5xl">Lost and Found</h1>
      <p className="mt-2 text-lg">Post a photo so the owner can recognise it.</p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[320px_1fr]">
        <form onSubmit={submit} className="space-y-3 rounded-lg bg-white p-4">
          <h2 className="text-xl font-bold">Post an item</h2>
          <select name="type" className="field" aria-label="Lost or found">
            <option value="lost">I lost this</option>
            <option value="found">I found this</option>
          </select>
          <input name="title" className="field" placeholder="Item name" aria-label="Item name" required maxLength={80} />
          <input name="place" className="field" placeholder="Where?" aria-label="Place" required maxLength={80} />
          <input name="contact" className="field" placeholder="Phone or email (shown publicly)" aria-label="Contact" required maxLength={80} />
          <textarea name="details" className="field" placeholder="Details (colour, marks)" aria-label="Details" rows={3} maxLength={300} />
          <label className="block text-sm font-semibold">
            Photo
            <input type="file" accept="image/*" onChange={pickImage} className="mt-1 block w-full font-normal" />
          </label>
          {image && <img src={image} alt="Preview of your photo" className="max-h-48 w-full rounded object-contain" />}
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-md bg-[#14282f] py-3 font-bold text-white disabled:opacity-60">
            {busy ? "Posting…" : "Post item"}
          </button>
        </form>

        <section>
          <div className="flex flex-wrap gap-2">
            <input className="field !w-auto flex-1" placeholder="Search items or places" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
            {["all", "lost", "found"].map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                className={`rounded-md px-4 py-2 font-semibold capitalize ${filter === f ? "bg-[#14282f] text-white" : "bg-white"}`}>
                {f}
              </button>
            ))}
          </div>

          {shown.length === 0 && <p className="mt-8">No items to show. Post one, or change your search.</p>}

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((i) => (
              <li key={i.id} className="tag overflow-hidden rounded-t-[2rem] rounded-b-lg bg-white">
                <img src={i.image} alt={i.title} className="h-48 w-full object-cover" />
                <div className="space-y-1 p-4 break-words">
                  <span className={`inline-block rounded px-2 py-0.5 text-sm font-bold ${i.returned ? "bg-green-200" : i.type === "lost" ? "bg-red-200" : "bg-amber-200"}`}>
                    {i.returned ? "Returned" : i.type === "lost" ? "Lost" : "Found"}
                  </span>
                  <h3 className="text-lg font-bold">{i.title}</h3>
                  <p>{i.place}, {new Date(i.date).toLocaleDateString()}</p>
                  {i.details && <p className="text-sm">{i.details}</p>}
                  {!i.returned && (
                    <>
                      <p className="font-semibold">Contact: {i.contact}</p>
                      <button onClick={() => markReturned(i.id)} className="pt-2 text-sm underline">Mark as returned</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
