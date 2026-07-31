/**
 * Generates the `places` table migration, seeded from src/data/visited.json,
 * so applying it preserves the current travel data. Run:
 *   node scripts/build-places-migration.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "supabase", "migrations", "20260625120000_places.sql");

const sqlStr = (s) => "'" + String(s).replace(/'/g, "''") + "'";

const main = async () => {
  const visited = JSON.parse(await readFile(join(ROOT, "src", "data", "visited.json"), "utf8"));

  const ddl = `-- Travel: visited countries + nested states (managed in the admin "Travel" tab)
CREATE TABLE public.places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  iso3 TEXT NOT NULL,
  name TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{"year":"","story":[],"photos":[],"states":[]}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read places" ON public.places FOR SELECT USING (true);
CREATE POLICY "Admins can insert places" ON public.places FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update places" ON public.places FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete places" ON public.places FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_places_updated_at BEFORE UPDATE ON public.places
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
`;

  const rows = visited.map((c, i) => {
    const content = {
      year: c.year ?? "",
      story: c.story ?? [],
      photos: c.photos ?? [],
      states: (c.states ?? []).map((s) => ({
        name: s.name,
        year: s.year ?? "",
        story: s.story ?? [],
        photos: s.photos ?? [],
      })),
    };
    return `INSERT INTO public.places (code, iso3, name, content, sort_order) VALUES (${sqlStr(c.code)}, ${sqlStr(c.iso3)}, ${sqlStr(c.name)}, ${sqlStr(JSON.stringify(content))}::jsonb, ${i});`;
  });

  const sql = `${ddl}\n-- Seed from visited.json\n${rows.join("\n")}\n`;
  await writeFile(OUT, sql);
  console.log(`Wrote ${OUT} (${visited.length} countries seeded).`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
