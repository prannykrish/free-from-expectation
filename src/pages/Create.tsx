import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { CREATE_SAMPLES } from "@/data/createSamples";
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
 * CREATE — the brand's engine. Three forms of storytelling (writing, film,
 * music), each kept in its own distinct shape: writing as an editorial list,
 * film as cinematic stills, music as a tracklist. Each craft opens with a
 * first-person line on how I think about the form. Works open the project page.
 *
 * Reads real rows from `projects`; merges in sample works while building.
 */

// While building, show sample works alongside any real projects.
const PREVIEW_SAMPLES = true;

type Work = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  cover_image_url: string | null;
  year: number | null;
  award?: string | null;
};

const yearOf = (iso: string | null | undefined) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.getFullYear();
};

const CRAFTS: { key: Work["category"]; eyebrow: string; philosophy: string }[] = [
  {
    key: "writing",
    eyebrow: "Writing",
    philosophy: "Prose is where I find out what I actually think. The page won't let you fake it.",
  },
  {
    key: "film",
    eyebrow: "Film",
    philosophy: "Film is the closest I've found to handing someone else your eyes for a while.",
  },
  {
    key: "music",
    eyebrow: "Music",
    philosophy: "Music reaches the feeling before words can explain it. I start here, then write toward it.",
  },
];

/** Eyebrow + craft title + the philosophy line. */
const CraftHeader = ({ eyebrow, philosophy }: { eyebrow: string; philosophy: string }) => (
  <Reveal className="mb-12 md:mb-16">
    <Mark>{eyebrow}</Mark>
    <p className="mt-4 max-w-[34ch] text-2xl font-light italic leading-snug md:text-3xl">
      {philosophy}
    </p>
  </Reveal>
);

const Award = ({ award }: { award?: string | null }) =>
  award ? (
    <span
      className="mt-3 inline-flex items-center gap-2 text-[0.62rem] font-light uppercase tracking-[0.22em]"
      style={{ color: ACCENT, fontFamily: '"JetBrains Mono", monospace' }}
    >
      ★ {award}
    </span>
  ) : null;

/** WRITING — calm editorial list, year on the left. */
const WritingList = ({ works }: { works: Work[] }) => (
  <ul className="max-w-3xl border-t" style={{ borderColor: HAIR }}>
    {works.map((w, i) => (
      <motion.li
        key={w.id}
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.6, delay: i * 0.05, ease: EASE }}
        className="border-b"
        style={{ borderColor: HAIR }}
      >
        <Link
          to={`/project/${w.id}`}
          className="group grid grid-cols-[auto_1fr] items-baseline gap-6 py-8 md:gap-10 md:py-10"
        >
          <Mark className="w-12 shrink-0">{w.year ?? ""}</Mark>
          <div>
            <h4 className="text-2xl font-normal leading-snug transition-opacity duration-500 group-hover:opacity-60 md:text-[1.7rem]">
              {w.title}
            </h4>
            {w.description && (
              <p className="mt-3 max-w-xl text-base font-light italic" style={{ color: INK_MUTED }}>
                {w.description}
              </p>
            )}
            <Award award={w.award} />
          </div>
        </Link>
      </motion.li>
    ))}
  </ul>
);

/** FILM — cinematic stills with a program note beneath. */
const FilmStills = ({ works }: { works: Work[] }) => (
  <div className="space-y-24 md:space-y-32">
    {works.map((w, i) => (
      <motion.div
        key={w.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
      >
        <Link to={`/project/${w.id}`} className="group block">
          <div className="overflow-hidden rounded-2xl" style={{ background: `${INK}0d` }}>
            {w.cover_image_url ? (
              <img
                src={w.cover_image_url}
                alt={w.title}
                loading="lazy"
                className="aspect-[21/9] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.015]"
              />
            ) : (
              <div className="flex aspect-[21/9] items-center justify-center" style={{ background: `linear-gradient(150deg, ${INK}12, ${INK}05)` }}>
                <span className="text-6xl font-light italic" style={{ color: `${INK}40` }}>
                  {w.title.charAt(0)}
                </span>
              </div>
            )}
          </div>
          <div className="mt-8 flex items-baseline justify-between gap-6">
            <div className="max-w-2xl">
              <Mark>{String(i + 1).padStart(2, "0")} · Still</Mark>
              <h4 className="mt-3 text-3xl font-light leading-[1.1] transition-opacity duration-500 group-hover:opacity-60 md:text-5xl">
                {w.title}
              </h4>
              {w.description && (
                <p className="mt-5 max-w-xl text-base font-light italic md:text-lg" style={{ color: INK_MUTED }}>
                  {w.description}
                </p>
              )}
              <Award award={w.award} />
            </div>
            {w.year && <Mark className="shrink-0 pt-2">{w.year}</Mark>}
          </div>
        </Link>
      </motion.div>
    ))}
  </div>
);

/** MUSIC — tracklist with square artwork. */
const MusicList = ({ works }: { works: Work[] }) => (
  <ul className="max-w-3xl">
    {works.map((w, i) => (
      <motion.li
        key={w.id}
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
        className="border-t last:border-b"
        style={{ borderColor: HAIR }}
      >
        <Link
          to={`/project/${w.id}`}
          className="group grid grid-cols-[auto_auto_1fr_auto] items-center gap-5 py-6 md:gap-8 md:py-7"
        >
          <Mark className="w-6 md:w-7">{String(i + 1).padStart(2, "0")}</Mark>
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg md:h-[68px] md:w-[68px]" style={{ background: `${INK}0d` }}>
            {w.cover_image_url ? (
              <img
                src={w.cover_image_url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg italic" style={{ color: `${INK}40` }}>
                ♪
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-xl font-normal transition-opacity duration-500 group-hover:opacity-60 md:text-2xl">
              {w.title}
            </h4>
            {w.description && (
              <p className="mt-1 line-clamp-1 text-sm font-light" style={{ color: INK_MUTED }}>
                {w.description}
              </p>
            )}
          </div>
          {w.year && <Mark className="shrink-0">{w.year}</Mark>}
        </Link>
      </motion.li>
    ))}
  </ul>
);

const Create = () => {
  const [projects, setProjects] = useState<Work[]>([]);

  useEffect(() => {
    supabase
      .from("projects")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        const rows: Work[] = (data ?? []).map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          // normalize legacy creative subcategories to a top-level craft
          category:
            p.category === "creative" && p.subcategory ? p.subcategory : p.category,
          cover_image_url: p.cover_image_url ?? p.image_url,
          year: yearOf(p.created_at),
        }));
        const samples: Work[] = PREVIEW_SAMPLES
          ? CREATE_SAMPLES.map((s) => ({
              id: s.id,
              title: s.title,
              description: s.description,
              category: s.category,
              cover_image_url: s.cover_image_url,
              year: s.year,
              award: s.award,
            }))
          : [];
        setProjects([...samples, ...rows]);
      });
  }, []);

  const byCraft = useMemo(() => {
    const pick = (key: string) => projects.filter((p) => p.category === key);
    return { writing: pick("writing"), film: pick("film"), music: pick("music") };
  }, [projects]);

  const renderCraft = (key: Work["category"], works: Work[]) => {
    if (works.length === 0) return null;
    if (key === "writing") return <WritingList works={works} />;
    if (key === "film") return <FilmStills works={works} />;
    return <MusicList works={works} />;
  };

  return (
    <PaperShell>
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b" style={{ background: PAPER, borderColor: HAIR }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 md:px-10">
          <Link to="/" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← free from expectation</Mark>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-32 pt-16 md:px-10 md:pt-24">
        {/* Engine intro */}
        <Reveal>
          <Mark>Create · the engine</Mark>
          <h1 className="mt-6 max-w-[20ch] text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
            Learning to tell stories worth telling.
          </h1>
          <p className="mt-7 max-w-[52ch] text-lg font-light leading-relaxed md:text-xl" style={{ color: INK_MUTED }}>
            Three forms, one obsession: getting good enough at storytelling that
            one day I can tell <em className="italic">yours</em>. The work below is
            me practicing in public — books, films, songs — on the way to mastery.
          </p>
        </Reveal>

        {/* Crafts */}
        {CRAFTS.map((craft, i) => {
          const works = byCraft[craft.key as keyof typeof byCraft];
          if (works.length === 0) return null;
          return (
            <section
              key={craft.key}
              className="mt-24 border-t pt-16 md:mt-32 md:pt-24"
              style={{ borderColor: HAIR }}
            >
              <CraftHeader eyebrow={craft.eyebrow} philosophy={craft.philosophy} />
              {renderCraft(craft.key, works)}
            </section>
          );
        })}
      </main>
    </PaperShell>
  );
};

export default Create;
