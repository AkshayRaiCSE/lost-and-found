// Saves items in data/items.json so no database is needed.
import { promises as fs } from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "items.json");
let queue = Promise.resolve();

export async function readItems() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return []; // nothing posted yet
    throw err;
  }
}

// Writes run one at a time, so two posts can't overwrite each other.
export function updateItems(change) {
  const run = queue.then(async () => {
    const items = change(await readItems());
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(items));
    return items;
  });
  queue = run.catch(() => {});
  return run;
}
