import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
 * ATHLETIC — the arena. Races and feats I've done or am training for (each with
 * a story + photos), then "the list": the bucket list of challenges, tracked as
 * done or not. Front-end sample data for now; wire to admin/DB in a follow-up,
 * like the other sections.
 */

type Status = "done" | "training" | "someday";
const ph = (seed: string) => `https://picsum.photos/seed/${seed}/900/700`;

const STATUS_LABEL: Record<Status, string> = {
  done: "Done",
  training: "In training",
  someday: "Someday",
};

type Feat = {
  title: string;
  year: string;
  status: Status;
  blurb: string;
  story: string[];
  photos: string[];
};

const FEATS: Feat[] = [
  {
    title: "The Marathon",
    year: "2024",
    status: "done",
    blurb: "26.2 miles. My first proof that the voice telling you to stop is lying.",
    story: [
      "I trained for a year and still had no idea what mile 20 would do to me. Everyone warns you about the wall. Nobody tells you it's a voice, and that it's reasonable, and that it only wants you to be comfortable.",
      "I crossed the line slower than I wanted and prouder than I've ever been. It's the first time my body taught my mind something instead of the other way around.",
    ],
    photos: [ph("marathon1"), ph("marathon2")],
  },
  {
    title: "The Ironman",
    year: "2026",
    status: "training",
    blurb: "140.6 miles — swim, bike, run. The biggest thing I've ever pointed myself at.",
    story: [
      "2.4 miles of swimming, 112 on the bike, then a full marathon on top. I'm deep in the training now: the early alarms, the long empty weekend rides, the slow accumulation of a person who can do this.",
      "I don't know yet if I'll finish. That's exactly why it's worth doing.",
    ],
    photos: [ph("ironman1"), ph("ironman2"), ph("ironman3")],
  },
  {
    title: "The Trail 50K",
    year: "2023",
    status: "done",
    blurb: "31 miles of mountain — my first taste of going past what felt possible.",
    story: [
      "Longer than a marathon, all of it up and down a mountain. The kind of day where you stop racing anyone else and just negotiate, hour by hour, with yourself.",
    ],
    photos: [ph("trail1")],
  },
];

type ListItem = { name: string; note?: string; done: boolean };

const BUCKET: ListItem[] = [
  { name: "Run a marathon", note: "2024", done: true },
  { name: "Finish a trail ultra (50K)", note: "2023", done: true },
  { name: "Finish an Ironman", note: "in training", done: false },
  { name: "Break 3 hours in the marathon", done: false },
  { name: "Run an ultramarathon (100 miles)", done: false },
  { name: "A race on every continent", done: false },
  { name: "Swim across a channel", done: false },
];

const StatusMark = ({ status }: { status: Status }) => (
  <span
    className="text-[0.62rem] font-light uppercase tracking-[0.22em]"
    style={{ color: status === "done" ? ACCENT : INK_MUTED, fontFamily: '"JetBrains Mono", monospace' }}
  >
    {status === "done" ? "✓ " : ""}
    {STATUS_LABEL[status]}
  </span>
);

const Athletic = () => {
  const doneCount = BUCKET.filter((b) => b.done).length;

  return (
    <PaperShell>
      <header className="sticky top-0 z-20 border-b" style={{ background: PAPER, borderColor: HAIR }}>
        <div className="mx-auto flex max-w-4xl items-center px-6 py-5 md:px-10">
          <Link to="/" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← free from expectation</Mark>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-32 pt-16 md:px-10 md:pt-24">
        {/* Intro */}
        <Reveal>
          <Mark>Athletic · the arena</Mark>
          <h1 className="mt-6 max-w-[18ch] text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
            How far I've pushed.
          </h1>
          <p className="mt-7 max-w-[50ch] text-lg font-light leading-relaxed md:text-xl" style={{ color: INK_MUTED }}>
            Endurance is just storytelling with your body — you find out who you
            are in the part that hurts.
          </p>
        </Reveal>

        {/* Feats */}
        <section className="mt-20 border-t pt-14 md:mt-28 md:pt-20" style={{ borderColor: HAIR }}>
          <Reveal>
            <Mark>The record</Mark>
          </Reveal>

          <div className="mt-12 space-y-16 md:space-y-20">
            {FEATS.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, ease: EASE, delay: (i % 2) * 0.05 }}
              >
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <StatusMark status={f.status} />
                  <Mark>{f.year}</Mark>
                </div>
                <h3 className="text-3xl font-light leading-[1.12] tracking-[-0.01em] md:text-4xl">
                  {f.title}
                </h3>
                <p className="mt-4 max-w-2xl text-lg font-light italic" style={{ color: INK_MUTED }}>
                  {f.blurb}
                </p>
                <div className="mt-6 max-w-2xl space-y-4 text-lg font-light leading-relaxed">
                  {f.story.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
                {f.photos.length > 0 && (
                  <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
                    {f.photos.map((src, j) => (
                      <div key={j} className="overflow-hidden rounded-xl" style={{ background: `${INK}0d` }}>
                        <img
                          src={src}
                          alt={`${f.title} ${j + 1}`}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* The list */}
        <section className="mt-20 border-t pt-14 md:mt-28 md:pt-20" style={{ borderColor: HAIR }}>
          <Reveal>
            <div className="flex items-baseline justify-between gap-4">
              <Mark>The list</Mark>
              <Mark>{doneCount} / {BUCKET.length} done</Mark>
            </div>
          </Reveal>

          <ul className="mt-10 divide-y" style={{ borderColor: HAIR }}>
            {BUCKET.map((item, i) => (
              <motion.li
                key={item.name}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.5, delay: i * 0.04 }}
                className="flex items-center gap-4 border-t py-5"
                style={{ borderColor: HAIR }}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs"
                  style={{
                    borderColor: item.done ? ACCENT : `${INK}33`,
                    color: item.done ? ACCENT : "transparent",
                  }}
                >
                  ✓
                </span>
                <span
                  className="flex-1 text-lg font-light md:text-xl"
                  style={{ color: item.done ? INK : INK_MUTED }}
                >
                  {item.name}
                </span>
                {item.note && <Mark>{item.note}</Mark>}
              </motion.li>
            ))}
          </ul>
        </section>
      </main>
    </PaperShell>
  );
};

export default Athletic;
