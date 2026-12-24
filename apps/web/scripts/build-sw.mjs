// Builds app/sw.ts into public/serwist/. `next build` runs it through
// runAfterProductionCompile in next.config.ts, and `pnpm dev` before starting.
//
// Not a route handler (serwist's documented setup): revalidatePath("/", "layout")
// makes Vercel re-run it at request time, where its build inputs don't exist.
// See https://github.com/serwist/serwist/issues/360
import { spawnSync } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { createSerwistRoute } from "@serwist/turbopack";

const OUT_DIR = path.join(process.cwd(), "public", "serwist");

// Before the build, so a previous worker does not end up in the manifest.
await rm(OUT_DIR, { recursive: true, force: true });

const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() ||
  crypto.randomUUID();

const { generateStaticParams, GET } = createSerwistRoute({
  // The game's page loads these through /_next/image, so a precached original is never read.
  // Its small CSS backgrounds stay in. The first entry is serwist's default, which this replaces.
  globIgnores: [
    "**/node_modules/**/*",
    ".next/static/media/*.webp",
    "public/images/biergarten-rush/{cover,garden-*,play-*}.webp",
    "public/images/biergarten-rush/share.jpg",
  ],
  additionalPrecacheEntries: [
    { url: "/offline", revision },
    { url: "/", revision: revision + "-home" },
    { url: "/home", revision: revision + "-home-page" },
  ],
  swSrc: "app/sw.ts",
  // Otherwise dev bundles the worker twice.
  rebuildOnChange: false,
});

const files = await generateStaticParams();
await mkdir(OUT_DIR, { recursive: true });
for (const { path: filePath } of files) {
  const response = await GET(undefined, { params: Promise.resolve({ path: filePath }) });
  await writeFile(path.join(OUT_DIR, filePath), await response.text());
}
