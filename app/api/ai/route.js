// AI feature: Gemini looks at the photo and suggests the item name and details.
// The API key stays on the server (.env.local locally, Environment Variables on Vercel).

// Give the function room to retry (Vercel's default is short on the free plan).
export const maxDuration = 30;

// Gemini returns these when it is busy or briefly down - worth retrying.
const RETRYABLE = new Set([429, 500, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function askGemini(model, image, prompt) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [
        { parts: [{ inline_data: { mime_type: "image/jpeg", data: image.split(",")[1] } }, { text: prompt }] },
      ],
      generationConfig: { responseMimeType: "application/json" },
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

  const primary = process.env.GEMINI_MODEL || "gemini-flash-latest";
  // If the main model is overloaded, a lighter model usually still has capacity.
  const models = [primary, primary, "gemini-flash-lite-latest"];
  const prompt =
    'This is a photo of a lost or found item. Reply with JSON only: {"title": "short item name, max 6 words", "details": "colour, brand and any marks you can see, max 2 sentences"}';

  let res;
  for (let i = 0; i < models.length; i++) {
    try {
      res = await askGemini(models[i], image, prompt);
    } catch (err) {
      console.log("Gemini network error:", err.message);
      res = null;
    }
    if (res?.ok) break;
    if (res) console.log(`Gemini error (${models[i]}, try ${i + 1}):`, res.status, await res.text());
    if (res && !RETRYABLE.has(res.status)) break; // e.g. 400/403 - retrying won't help
    if (i < models.length - 1) await sleep(1000 * (i + 1));
  }

  if (!res?.ok) {
    const busy = !res || RETRYABLE.has(res.status);
    return Response.json(
      {
        error: busy
          ? "The AI is busy right now. Please try again in a few seconds."
          : `The AI request failed (error ${res.status}).`,
      },
      { status: 502 }
    );
  }

  try {
    const data = await res.json();
    const result = JSON.parse(data.candidates[0].content.parts[0].text);
    return Response.json({
      title: String(result.title ?? "").slice(0, 80),
      details: String(result.details ?? "").slice(0, 300),
    });
  } catch (err) {
    console.log("Could not read AI answer:", err.message);
    return Response.json({ error: "The AI answer could not be read. Try again." }, { status: 502 });
  }
}
