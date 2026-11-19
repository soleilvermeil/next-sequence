// Synology writes an `@eaDir` directory into folders it indexes.
// Next.js treats every `app/@…` directory as a parallel route, so the
// build fails asking for `@eaDir/default.js`. Remove them before dev and build.
import { readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const skip = new Set(["node_modules", ".git", ".next"]);

function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (skip.has(entry.name)) continue;

    const full = join(dir, entry.name);
    if (entry.name === "@eaDir") {
      rmSync(full, { recursive: true, force: true });
      continue;
    }
    walk(full);
  }
}

walk(process.cwd());
