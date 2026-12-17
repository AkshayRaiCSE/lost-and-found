// Saves items in a JSON file (no database needed).
import { promises as fs } from "fs";
import path from "path";

// Vercel only allows writing to /tmp
const FOLDER = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), "data");
const FILE = path.join(FOLDER, "items.json");
let queue = Promise.resolve();

export async function readItems() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return []; // no items yet
    throw err;
  }
}

// Writes happen one at a time so posts don't overwrite each other
export function updateItems(change) {
  const run = queue.then(async () => {
    const items = change(await readItems());
    await fs.mkdir(FOLDER, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(items));
    return items;
  });
  queue = run.catch(() => {});
  return run;
}
