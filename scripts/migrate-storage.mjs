/**
 * One-time media migration: copies every image from the OLD (Lovable) Supabase
 * storage bucket into your NEW project's bucket, then rewrites the URLs in the
 * database. After this, nothing depends on the old project anymore.
 *
 * Run from the repo root, with your NEW project's SERVICE ROLE key
 * (Supabase → Project Settings → API → `service_role`, the secret one):
 *
 *   SERVICE_KEY="eyJ...service_role..." node scripts/migrate-storage.mjs
 *
 * Safe to re-run (uploads use upsert). Only touches old-Supabase-storage URLs —
 * YouTube/Spotify/article links are left alone.
 */
import { createClient } from "@supabase/supabase-js";

const NEW_URL = "https://ijiugxgbdaseyywpzwgx.supabase.co";
const OLD_HOST = "brudlseimccbevcpdwkv.supabase.co";
const NEW_HOST = "ijiugxgbdaseyywpzwgx.supabase.co";
const MARKER = "/storage/v1/object/public/media/";

const SERVICE_KEY = process.env.SERVICE_KEY;
if (!SERVICE_KEY) {
  console.error("Set SERVICE_KEY to your NEW project's service_role key. See the header of this file.");
  process.exit(1);
}

const db = createClient(NEW_URL, SERVICE_KEY, { auth: { persistSession: false } });

// Columns that can contain storage URLs, per table.
const TABLES = {
  projects: ["image_url", "cover_image_url", "video_url", "detail_content", "metadata"],
  blog_posts: ["cover_image_url", "content", "excerpt"],
  places: ["content"],
};

const rows = {};
for (const t of Object.keys(TABLES)) {
  const { data, error } = await db.from(t).select("*");
  if (error) throw new Error(`read ${t}: ${error.message}`);
  rows[t] = data;
}

// 1. Find every old-storage URL referenced anywhere.
const urlRe = new RegExp(`https?://${OLD_HOST.replace(/\./g, "\\.")}${MARKER}[^"'\\\\ )]+`, "g");
const urls = [...new Set(JSON.stringify(rows).match(urlRe) || [])];
console.log(`Found ${urls.length} old-storage files referenced.`);

// 2. Download from old (public) → upload to new bucket at the same key.
let ok = 0, fail = 0;
for (const url of urls) {
  const key = decodeURIComponent(url.split(MARKER)[1]);
  try {
    const res = await fetch(url);
    if (!res.ok) { console.warn(`  ✗ download ${res.status}: ${key}`); fail++; continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get("content-type") || undefined;
    const { error } = await db.storage.from("media").upload(key, buf, { contentType, upsert: true });
    if (error) { console.warn(`  ✗ upload: ${key} — ${error.message}`); fail++; continue; }
    ok++;
    if (ok % 5 === 0) console.log(`  …${ok}/${urls.length}`);
  } catch (e) { console.warn(`  ✗ ${key} — ${e.message}`); fail++; }
}
console.log(`Uploaded ${ok}, failed ${fail}.`);

// 3. Rewrite URLs (host swap) in the database.
const swap = (v) => {
  if (v == null) return v;
  if (typeof v === "string") return v.split(OLD_HOST).join(NEW_HOST);
  const s = JSON.stringify(v);
  return s.includes(OLD_HOST) ? JSON.parse(s.split(OLD_HOST).join(NEW_HOST)) : v;
};

let updated = 0;
for (const [t, cols] of Object.entries(TABLES)) {
  for (const row of rows[t]) {
    const patch = {};
    for (const c of cols) {
      const nv = swap(row[c]);
      if (JSON.stringify(nv) !== JSON.stringify(row[c])) patch[c] = nv;
    }
    if (Object.keys(patch).length) {
      const { error } = await db.from(t).update(patch).eq("id", row.id);
      if (error) console.warn(`  ✗ update ${t}/${row.id}: ${error.message}`);
      else updated++;
    }
  }
}
console.log(`Rewrote URLs on ${updated} rows.`);
console.log("Done — media now lives in your project. You can delete the old Lovable project when ready.");
