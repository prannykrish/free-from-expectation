import { PaperShell, TopBar, Reveal, Mark, INK_MUTED } from "@/components/paper";

/**
 * A quiet placeholder for areas that exist on the home but aren't built yet
 * (e.g. Business). Same Paper & Ink shell, honest about being in progress.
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
    <TopBar />

    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6">
      <Reveal>
        <Mark>{eyebrow}</Mark>
        <h1 className="mt-4 text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-[42ch] text-base font-light italic" style={{ color: INK_MUTED }}>
          {note}
        </p>
      </Reveal>
    </main>
  </PaperShell>
);

export default ComingSoon;
