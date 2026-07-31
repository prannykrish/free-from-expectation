import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { JOURNAL_SAMPLES } from "@/data/journalSamples";
import {
  PaperShell,
  Reveal,
  Mark,
  INK,
  INK_MUTED,
  ACCENT,
  PAPER,
  HAIR,
  EASE,
} from "@/components/paper";

/**
 * THE JOURNAL — where everything learned across the avenues gets shared:
 * people met, research on storytelling, realizations, the process of a race
 * or a draft. Structure borrows the warmth of a good editorial blog
 * (featured story, rounded image cards, topics, search) rendered in Paper &
 * Ink. Photos are welcome here because each one is earned by its story.
 *
 * Reads from the existing `blog_posts` table. When the table is empty it
 * falls back to clearly-labelled sample entries so the layout is visible.
 */

type Entry = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  published_at: string | null;
  cover_image_url: string | null;
  sample?: boolean;
};

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Front-end-only demo entries (full posts live in @/data/journalSamples).
// They carry real slugs + content, so they're clickable like real posts.
const SAMPLES: Entry[] = JOURNAL_SAMPLES;

// While building, show the sample entries alongside any real posts so the
// layout stays full. Flip to false once there's enough real content.
const PREVIEW_SAMPLES = true;

/** A rounded image frame — real photo, or a quiet paper-toned placeholder.
 *  Falls back to the placeholder if the image fails to load. */
const Frame = ({
  url,
  title,
  className = "",
}: {
  url: string | null;
  title: string;
  className?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const showImage = url && !failed;
  return (
    <div
      className={`overflow-hidden rounded-2xl ${className}`}
      style={{ background: `${INK}0d` }}
    >
      {showImage ? (
        <img
          src={url}
          alt={title}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full items-end p-5" style={{ background: `linear-gradient(150deg, ${INK}12, ${INK}05)` }}>
          <Mark>no image yet</Mark>
        </div>
      )}
    </div>
  );
};

const Journal = () => {
  const [posts, setPosts] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [topic, setTopic] = useState<string>("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => {
        const rows: Entry[] = (data ?? []).map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          published_at: p.published_at,
          cover_image_url: p.cover_image_url,
        }));
        const withSamples = PREVIEW_SAMPLES
          ? [...SAMPLES, ...rows]
          : rows.length > 0
            ? rows
            : SAMPLES;
        setPosts(withSamples);
        setLoaded(true);
      });
  }, []);

  const usingSamples = loaded && posts.some((p) => p.sample);

  const topics = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.category && set.add(p.category));
    return ["All", ...Array.from(set)];
  }, [posts]);

  const filtering = topic !== "All" || query.trim() !== "";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const okTopic = topic === "All" || p.category === topic;
      const okQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.excerpt ?? "").toLowerCase().includes(q);
      return okTopic && okQuery;
    });
  }, [posts, topic, query]);

  // No filter → first entry is the feature, the rest fill the grid.
  const featured = !filtering ? filtered[0] : undefined;
  const grid = featured ? filtered.slice(1) : filtered;

  const CardInner = ({ entry }: { entry: Entry }) => (
    <>
      <Frame url={entry.cover_image_url} title={entry.title} className="aspect-[16/10]" />
      <div className="mt-5">
        <Mark>{entry.category}</Mark>
        <h3 className="mt-2 text-xl font-normal leading-snug transition-colors duration-500 group-hover:opacity-70 md:text-2xl">
          {entry.title}
        </h3>
        <Mark className="mt-3 block">{formatDate(entry.published_at)}</Mark>
      </div>
    </>
  );

  return (
    <PaperShell>
      {/* ── Minimal top bar ─────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-20 border-b"
        style={{ background: PAPER, borderColor: HAIR }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 md:px-10">
          <Link to="/" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← free from expectation</Mark>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-32 pt-16 md:px-10 md:pt-24">
        {/* ── Title ─────────────────────────────────────────────────────── */}
        <Reveal>
          <h1 className="max-w-[18ch] text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
            What I'm learning, as I go.
          </h1>
          <p className="mt-6 max-w-[42ch] text-lg font-light italic md:text-xl" style={{ color: INK_MUTED }}>
            People I've met, things I've researched, realizations on the road —
            the process behind the stories.
          </p>
          {usingSamples && (
            <p className="mt-6">
              <Mark>sample layout · your real entries will appear here</Mark>
            </p>
          )}
        </Reveal>

        {/* ── Featured story ────────────────────────────────────────────── */}
        {featured && (
          <Reveal delay={0.05} className="mt-16 md:mt-20">
            <Link
              to={`/blog/${featured.slug}`}
              className="group grid items-center gap-8 md:grid-cols-[1.55fr_1fr] md:gap-12"
            >
              <Frame url={featured.cover_image_url} title={featured.title} className="aspect-[16/9]" />
              <FeatureText entry={featured} />
            </Link>
          </Reveal>
        )}

        {/* ── Controls: topics + search ─────────────────────────────────── */}
        <div className="mt-20 border-t pt-12 md:mt-28" style={{ borderColor: HAIR }}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Mark className="mr-2">Topics</Mark>
              {topics.map((t) => {
                const active = t === topic;
                return (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className="rounded-full px-4 py-1.5 text-sm font-light transition-all duration-300"
                    style={{
                      background: active ? INK : "transparent",
                      color: active ? PAPER : INK,
                      border: `1px solid ${active ? INK : HAIR}`,
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <div className="md:w-72">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the journal"
                className="w-full rounded-full bg-transparent px-5 py-2.5 text-sm font-light outline-none transition-colors duration-300 placeholder:opacity-50 focus:border-current"
                style={{ border: `1px solid ${HAIR}`, color: INK }}
              />
            </div>
          </div>
        </div>

        {/* ── Grid ──────────────────────────────────────────────────────── */}
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 3) * 0.06 }}
            >
              <Link to={`/blog/${entry.slug}`} className="group block">
                <CardInner entry={entry} />
              </Link>
            </motion.div>
          ))}
        </div>

        {loaded && filtered.length === 0 && (
          <p className="py-24 text-center text-lg font-light italic" style={{ color: INK_MUTED }}>
            Nothing here yet, for that.
          </p>
        )}
      </main>
    </PaperShell>
  );
};

/** Right-hand column of the featured story. */
const FeatureText = ({ entry }: { entry: Entry }) => (
  <div>
    <Mark>{entry.category}</Mark>
    <h2 className="mt-3 text-3xl font-light leading-[1.12] tracking-[-0.01em] md:text-4xl">
      {entry.title}
    </h2>
    {entry.excerpt && (
      <p className="mt-4 text-base font-light leading-relaxed md:text-lg" style={{ color: INK_MUTED }}>
        {entry.excerpt}
      </p>
    )}
    <span
      className="mt-6 inline-block text-base font-light italic underline decoration-1 underline-offset-4"
      style={{ textDecorationColor: ACCENT }}
    >
      Read →
    </span>
  </div>
);

export default Journal;
