// On Windows, Next 16's static export writes segment-prefetch payloads as nested folders, e.g.
//   out/how-to-think/__next.$d$book/__PAGE__.txt
// while the client router fetches one dotted file name:
//   /how-to-think/__next.$d$book.__PAGE__.txt
// (macOS and Linux builds, including Cloudflare's, already write the dotted names.) On a Windows
// build every client navigation logged a 404, so this writes the dotted copies next to the folders.
// Elsewhere it finds nothing to do. Runs after `next build`.
import { copyFile, readdir } from "node:fs/promises";
import path from "node:path";

const out = path.join(process.cwd(), "out");
let made = 0;

async function files(dir, rel = []) {
  const found = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) found.push(...(await files(path.join(dir, e.name), [...rel, e.name])));
    else found.push([...rel, e.name]);
  }
  return found;
}

async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const parts of await files(full)) {
        await copyFile(path.join(full, ...parts), path.join(dir, [e.name, ...parts].join(".")));
        made++;
      }
    } else await walk(full);
  }
}

await walk(out);
console.log(`flattened ${made} segment files`);
