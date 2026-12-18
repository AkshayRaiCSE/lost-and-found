// AI feature: Gemini looks at the photo and suggests the item name and details.
// The API key stays on the server (.env.local locally, Environment Variables on Vercel).

import { categoryIds, normalizeCategory } from "../../../lib/categories";

// Give the function room to retry (Vercel's default is short on the free plan).
export const maxDuration = 30;


async function askGemini(model, image, prompt) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    signal: AbortSignal.timeout(9000), // never let one call hang past 9s
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [
        { parts: [{ inline_data: { mime_type: "image/jpeg", data: image.split(",")[1] } }, { text: prompt }] },
      ],
      // thinkingBudget 0 = answer straight away (much faster for a simple photo description)
      generationConfig: { responseMimeType: "application/json", thinkingConfig: { thinkingBudget: 0 } },
    }),
  });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const image = body?.image;

  if (!image || !image.startsWith("data:image/jpeg;base64,")) {
    return Response.json({ error: "Add a photo first." }, { status: 400 });
  }
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "AI is not set up. Add GEMINI_API_KEY in the environment variables." }, { status: 500 });
  }

  // Try a different model each time instead of hammering one that is busy.
  const models = [...new Set([process.env.GEMINI_MODEL, "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"].filter(Boolean))];
  const prompt =
    `This is a photo of a lost or found item. Reply with JSON only: {"title": "short item name, max 6 words", "details": "colour, brand and any marks you can see, max 2 sentences", "category": "one of: ${categoryIds.join(", ")}"}`;

  let res;
  let lastStatus = "no response";
  let reason = "";
  for (const model of models) {
    try {
      res = await askGemini(model, image, prompt);
      lastStatus = res.status;
    } catch (err) {
      console.log(`Gemini network/timeout (${model}):`, err.message);
      lastStatus = "timeout";
      res = null;
      continue;
    }
    if (res.ok) break;
    const errText = await res.text();
    console.log(`Gemini error (${model}):`, res.status, errText);
    try {
      reason = JSON.parse(errText).error?.message?.slice(0, 160) || "";
    } catch {
      reason = "";
    }
    if (res.status === 400 || res.status === 403) break; // bad key/request - other models won't help
  }

  if (!res?.ok) {
    return Response.json({ error: `The AI is not responding (${lastStatus}). ${reason}`.trim() }, { status: 502 });
  }

  try {
    const data = await res.json();
    const result = JSON.parse(data.candidates[0].content.parts[0].text);
    return Response.json({
      title: String(result.title ?? "").slice(0, 80),
      details: String(result.details ?? "").slice(0, 300),
      category: normalizeCategory(result.category),
    });
  } catch (err) {
    console.log("Could not read AI answer:", err.message);
    return Response.json({ error: "The AI answer could not be read. Try again." }, { status: 502 });
  }
}
