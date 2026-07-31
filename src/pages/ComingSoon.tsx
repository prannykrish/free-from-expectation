import { Link } from "react-router-dom";
import { PaperShell, Reveal, Mark, INK_MUTED, HAIR } from "@/components/paper";

/**
 * A quiet placeholder for areas that exist on the home but aren't built yet
 * (Business, Athletic). Same Paper & Ink shell, honest about being in progress.
 */
const ComingSoon = ({
  eyebrow,
  title,
  note,
}: {
  eyebrow: string;
  title: string;
  note: string;
}) => (
  <PaperShell>
    <header className="sticky top-0 z-20 border-b" style={{ background: "#E8E1D2", borderColor: HAIR }}>
      <div className="mx-auto flex max-w-3xl items-center px-6 py-5 md:px-10">
        <Link to="/" className="transition-opacity duration-500 hover:opacity-60">
          <Mark>← free from expectation</Mark>
        </Link>
      </div>
    </header>

    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6">
      <Reveal>
        <Mark>{eyebrow}</Mark>
        <h1 className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-[42ch] text-lg font-light italic md:text-xl" style={{ color: INK_MUTED }}>
          {note}
        </p>
        <Link to="/" className="mt-10 inline-block transition-opacity duration-500 hover:opacity-60">
          <Mark>← back home</Mark>
        </Link>
      </Reveal>
    </main>
  </PaperShell>
);

export default ComingSoon;
