/**
 * Builds src/data/countries.json — the full list of world countries for the
 * admin "Travel" picker: { code (numeric ISO, matches the world map), iso3,
 * name }. Run once:  node scripts/build-countries.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const NE =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";

const main = async () => {
  // world-atlas is the source of the map's country ids + names (canonical code)
  const world = JSON.parse(
    await readFile(join(ROOT, "node_modules", "world-atlas", "countries-110m.json"), "utf8")
  );
  const geoms = world.objects.countries.geometries;

  // Natural Earth admin-0 gives us numeric -> alpha-3
  const res = await fetch(NE);
  if (!res.ok) throw new Error(`NE fetch failed: ${res.status}`);
  const ne = await res.json();
  const valid = (v) => v && v !== "-99";
  const iso3ByNumeric = new Map();
  const iso3ByName = new Map();
  for (const f of ne.features) {
    const p = f.properties;
    // ADM0_A3 is reliably populated (FRA, NOR…) where ISO_A3 is "-99".
    const a3 = [p.ADM0_A3, p.ISO_A3, p.ISO_A3_EH, p.adm0_a3].find(valid);
    if (!a3) continue;
    for (const raw of [p.ISO_N3, p.UN_A3, p.iso_n3]) {
      const n = parseInt(raw, 10);
      if (!Number.isNaN(n) && n > 0) iso3ByNumeric.set(n, a3);
    }
    if (p.NAME) iso3ByName.set(p.NAME, a3);
  }

  const countries = geoms
    .map((g) => ({
      code: String(g.id),
      iso3:
        iso3ByNumeric.get(parseInt(g.id, 10)) ??
        iso3ByName.get(g.properties?.name) ??
        null,
      name: g.properties?.name ?? "Unknown",
    }))
    .filter((c) => c.name !== "Antarctica")
    .sort((a, b) => a.name.localeCompare(b.name));

  await writeFile(
    join(ROOT, "src", "data", "countries.json"),
    JSON.stringify(countries, null, 0)
  );

  const missing = countries.filter((c) => !c.iso3).map((c) => c.name);
  console.log(`Wrote ${countries.length} countries.`);
  console.log(`Without iso3 (state maps unavailable): ${missing.length ? missing.join(", ") : "none"}`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
