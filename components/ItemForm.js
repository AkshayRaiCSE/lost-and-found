"use client";
import { useState } from "react";
import FormField from "./FormField";
import Button from "./Button";
import shrinkImage from "../lib/shrinkImage";
import { CATEGORIES, normalizeCategory } from "../lib/categories";

export default function ItemForm({ onSubmit }) {
  const [form, setForm] = useState({ type: "lost", category: "other", title: "", place: "", contact: "", details: "" });
  const [image, setImage] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImage(await shrinkImage(file));
      setErrors({ ...errors, image: "" });
    } catch {
      setImage("");
      setErrors({ ...errors, image: "That file couldn't be read. Try a JPG or PNG." });
    }
  }

  // AI: fills in the item name and details from the photo
  async function fillWithAI() {
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("The AI took too long to answer. Please try again.");
      }
      if (!res.ok) throw new Error(data.error);
      setForm({ ...form, title: data.title, details: data.details, category: normalizeCategory(data.category) });
    } catch (err) {
      setAiError(err.message || "AI failed. Fill the form yourself.");
    } finally {
      setAiLoading(false);
    }
  }

  function validate() {
    const newErrors = {};
    if (form.title.trim().length < 3) newErrors.title = "Item name must be at least 3 characters.";
    if (!form.place.trim()) newErrors.place = "Enter where it was lost or found.";
    if (!form.contact.trim()) newErrors.contact = "Enter a phone number or email.";
    if (!image) newErrors.image = "Add a photo of the item.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await onSubmit({ ...form, image });
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded bg-white p-4 shadow">
      <select name="type" value={form.type} onChange={handleChange} className="w-full rounded border border-gray-400 p-2">
        <option value="lost">I lost this</option>
        <option value="found">I found this</option>
      </select>

      <div>
        <label htmlFor="photo" className="font-semibold">Photo</label>
        <input id="photo" type="file" accept="image/*" onChange={handleImage} className="mt-1 block w-full" />
        {errors.image && <p className="text-sm text-red-600">{errors.image}</p>}
      </div>

      {image && (
        <div className="space-y-2">
          <img src={image} alt="Preview" className="max-h-48 rounded" />
          <Button color="gray" onClick={fillWithAI} disabled={aiLoading}>
            {aiLoading ? "AI is looking..." : "Fill name, details and category with AI"}
          </Button>
          {aiError && <p className="text-sm text-red-600">{aiError}</p>}
        </div>
      )}

      <div>
        <label htmlFor="category" className="font-semibold">Category</label>
        <select id="category" name="category" value={form.category} onChange={handleChange} className="mt-1 w-full rounded border border-gray-400 p-2">
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>

      <FormField label="Item name" name="title" value={form.title} onChange={handleChange} error={errors.title} maxLength={80} />
      <FormField label="Place" name="place" value={form.place} onChange={handleChange} error={errors.place} maxLength={80} />
      <FormField label="Contact (phone or email, shown publicly)" name="contact" value={form.contact} onChange={handleChange} error={errors.contact} maxLength={80} />
      <FormField label="Details" name="details" value={form.details} onChange={handleChange} multiline maxLength={300} />

      {submitError && <p className="text-red-600">{submitError}</p>}
      <Button type="submit" disabled={submitting}>{submitting ? "Posting..." : "Post item"}</Button>
    </form>
  );
}
