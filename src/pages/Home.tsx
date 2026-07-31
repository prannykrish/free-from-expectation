import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PaperShell, Mark, INK_MUTED, HAIR, EASE } from "@/components/paper";

/**
 * HOME — a calm, app-style launcher. The phrase as a personal reminder, then
 * one tappable tile per area. Doubles as the phone app's home screen: every
 * destination is one tap away, nothing on screen that isn't.
 */

const TILES: {
  eyebrow: string;
  title: string;
  note: string;
  to: string;
  wide?: boolean;
}[] = [
  { eyebrow: "Business", title: "What I'm building.", note: "ventures & ideas", to: "/business" },
  { eyebrow: "Creative", title: "Words, film, sound.", note: "writing · film · music", to: "/create" },
  { eyebrow: "Traveling", title: "Where I've been.", note: "the map", to: "/explore" },
  { eyebrow: "Athletic", title: "How far I've pushed.", note: "races & feats", to: "/athletic" },
  { eyebrow: "Blog", title: "What I'm learning.", note: "the journal", to: "/journal", wide: true },
];

const Home = () => (
  <PaperShell>
    <main className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: EASE }}
        className="text-3xl font-light leading-[1.05] tracking-[-0.01em] md:text-5xl"
      >
        free from expectation
      </motion.h1>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-16 md:gap-5">
        {TILES.map((t, i) => (
          <motion.div
            key={t.eyebrow}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.07 }}
            className={t.wide ? "sm:col-span-2" : ""}
          >
            <Link
              to={t.to}
              className="group flex h-full min-h-[150px] flex-col justify-between rounded-2xl border p-6 transition-transform duration-500 hover:-translate-y-0.5 md:p-7"
              style={{ borderColor: HAIR }}
            >
              <div>
                <Mark>{t.eyebrow}</Mark>
                <h2 className="mt-3 text-2xl font-light leading-snug md:text-[1.7rem]">
                  {t.title}
                </h2>
                <p className="mt-2 text-sm font-light italic" style={{ color: INK_MUTED }}>
                  {t.note}
                </p>
              </div>
              <span className="mt-8 inline-block transition-opacity duration-500 group-hover:opacity-60">
                <Mark>open →</Mark>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </main>
  </PaperShell>
);

export default Home;
