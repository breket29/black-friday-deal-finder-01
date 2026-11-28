// Bargain Beacon: hands the deal-finder site in. Copies app/ and screenshots/ from this
// repository to the output directory and writes /output/dossier.json with buildDossier
// from vendor/makefun-frontend.ts, exactly as the kit's starter does.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);

// Check the hand-in before reporting it: the site's entry page must be there, the
// dossier must parse, and the screenshots must be the ones the repo holds.
if (!existsSync(join(out, "app", "index.html"))) throw new Error("app/index.html missing from output");
JSON.parse(readFileSync(join(out, "dossier.json"), "utf8"));
const shots = readdirSync(join(out, "screenshots")).filter((f) => !f.startsWith("."));
if (shots.length < 3 || shots.length > 4) throw new Error(`expected 3-4 screenshots, found ${shots.length}`);
console.log(`handed in ${shots.length} screenshots (${shots.join(", ")}) and app/ with index.html`);

