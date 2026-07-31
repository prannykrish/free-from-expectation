/**
 * Generates admin-1 (state/province) geometry for ONLY the countries you've
 * visited — read from src/data/visited.json. Each country's shapes are written
 * to public/geo/<numericISO>.json, so the app can lazy-load a single country
 * when you click into it. Nothing else in the world is bundled.
 *
 *   node scripts/build-states.mjs           # generate any missing countries
 *   node scripts/build-states.mjs --force   # regenerate all
 *
 * To add a country: add it to visited.json (with its `code` + `iso3`) and run
 * this. The Natural Earth 10m source is only fetched if something is missing.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "public", "geo");
const LIST = join(ROOT, "src", "data", "visited.json");
const REF = join(ROOT, "src", "data", "countries.json");

const SRC =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson";
// For some countries admin-1 is far too granular (the UK = 232 districts). Use
// admin-0 map subunits instead, which gives the natural top-level divisions
// (England, Scotland, Wales, N. Ireland). Add an iso3 here to coarsen it.
const SUBUNITS_SRC =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_map_subunits.geojson";
const USE_SUBUNITS = new Set(["GBR"]);

const stateName = (p) => p.name || p.name_en || p.gn_name || p.woe_name || p.NAME || "Unnamed";
const round = (n) => Math.round(n * 1000) / 1000;
const roundCoords = (c) =>
  typeof c[0] === "number" ? [round(c[0]), round(c[1])] : c.map(roundCoords);
const roundGeometry = (g) =>
  g ? { ...g, coordinates: g.coordinates ? g.coordinates.map(roundCoords) : g.coordinates } : g;

// Resolve CLI args (country name, iso3, or numeric code) against countries.json.
const resolveArgs = async (args) => {
  const ref = JSON.parse(await readFile(REF, "utf8")).filter((c) => c.iso3);
  return args.map((arg) => {
    const q = arg.toLowerCase();
    const hit =
      ref.find((c) => c.iso3.toLowerCase() === q) ||
      ref.find((c) => c.code === arg) ||
      ref.find((c) => c.name.toLowerCase() === q) ||
      ref.find((c) => c.name.toLowerCase().includes(q));
    if (!hit) console.warn(`  ! couldn't match "${arg}"`);
    return hit;
  }).filter(Boolean);
};

const main = async () => {
  const argv = process.argv.slice(2);
  const force = argv.includes("--force");
  const names = argv.filter((a) => !a.startsWith("--"));
  await mkdir(OUT_DIR, { recursive: true });

  // With country args, generate exactly those (always overwrite). Otherwise
  // fall back to filling in whatever visited.json lists.
  const targets = names.length
    ? await resolveArgs(names)
    : JSON.parse(await readFile(LIST, "utf8"));

  const missing = names.length
    ? targets
    : targets.filter((c) => c.iso3 && (force || !existsSync(join(OUT_DIR, `${c.code}.json`))));

  if (missing.length === 0) {
    console.log("Nothing to generate.");
    return;
  }

  console.log(`Need geometry for: ${missing.map((c) => c.name).join(", ")}`);

  const fetchJson = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
    return res.json();
  };

  console.log("Fetching Natural Earth …");
  const data = await fetchJson(SRC);
  const needSubunits = missing.some((c) => USE_SUBUNITS.has(c.iso3));
  const subunits = needSubunits ? await fetchJson(SUBUNITS_SRC) : { features: [] };

  for (const c of missing) {
    const source = USE_SUBUNITS.has(c.iso3) ? subunits : data;
    const feats = source.features
      .filter((f) => (f.properties.adm0_a3 ?? f.properties.ADM0_A3) === c.iso3)
      .map((f) => ({
        type: "Feature",
        properties: { name: stateName(f.properties) },
        geometry: roundGeometry(f.geometry),
      }));
    if (feats.length === 0) {
      console.warn(`  ! ${c.name} (${c.iso3}): no admin-1 features found`);
      continue;
    }
    await writeFile(
      join(OUT_DIR, `${c.code}.json`),
      JSON.stringify({ type: "FeatureCollection", features: feats })
    );
    console.log(`  ✓ ${c.name}: ${feats.length} states`);
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
