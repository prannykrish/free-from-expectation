import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

/**
 * Paper & Ink — the shared design kit for the new direction.
 *
 * Every new section reads its palette, type, and motion from here so the
 * whole site stays one coherent surface. Tune a value once, it moves
 * everywhere. (Legacy velvet routes are untouched — they use the global
 * token system in index.css.)
 */

// Palette — warm, dimmed, book-like. Tune freely.
export const PAPER = "#E8E1D2"; // warm, dimmed bone
export const INK = "#1F1D1A"; // soft warm near-black
export const INK_MUTED = "#76705F"; // faded ink, secondary voice
export const ACCENT = "#9C3B2E"; // a single pen-mark red, used sparingly
export const HAIR = `${INK}1a`; // ~10% ink — hairline rules

export const SERIF = '"Newsreader", Georgia, "Times New Roman", serif';
export const MONO = '"JetBrains Mono", ui-monospace, monospace';
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Full-page paper surface. Sits above the legacy velvet body + grain (z-10). */
export const PaperShell = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`relative z-10 min-h-screen w-full ${className}`}
    style={{ background: PAPER, color: INK, fontFamily: SERIF }}
  >
    {children}
  </div>
);

/** App-style sticky top bar with a back chevron (defaults to home). */
export const TopBar = ({ to = "/" }: { to?: string }) => (
  <header
    className="sticky top-0 z-30 border-b"
    style={{ background: PAPER, borderColor: HAIR }}
  >
    <div className="mx-auto flex max-w-5xl items-center px-2 py-2 md:px-6">
      <Link
        to={to}
        aria-label="Back"
        className="flex h-11 w-11 items-center justify-center rounded-full transition-opacity duration-200 hover:opacity-60 active:opacity-40"
        style={{ color: INK }}
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={1.75} />
      </Link>
    </div>
  </header>
);

/** Ink-like surfacing: a quiet fade-up, the way a thought arrives. */
export const Reveal = ({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 1.1, ease: EASE, delay }}
    className={className}
  >
    {children}
  </motion.div>
);

/** A small uppercase mono label — the only non-serif voice on the page. */
export const Mark = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <span
    style={{ fontFamily: MONO, color: INK_MUTED }}
    className={`text-[0.62rem] font-light uppercase tracking-[0.32em] ${className}`}
  >
    {children}
  </span>
);
