import { motion } from "framer-motion";
import {
  EASE,
  SectionHeader,
  useOpenProject,
  yearOf,
  type Project,
} from "./_shared";

/**
 * WRITING — editorial, calm, text-only.
 * Narrow column left-aligned under the section header. Each entry sits in
 * a divided list with a light year column on the left — same rhythm as
 * the Journal section so the two feel like siblings.
 */
const WritingSection = ({ projects }: { projects: Project[] }) => {
  const open = useOpenProject();
  if (projects.length === 0) return null;

  return (
    <section id="writing" className="mb-24 md:mb-32">
      <SectionHeader eyebrow="Writing" title="Writing." />

      <div className="max-w-3xl">
        <ul className="divide-y divide-border/50 border-y border-border/50">
          {projects.map((p, i) => {
            const year = yearOf(p.created_at);
            return (
              <motion.li
                key={p.id}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.6, delay: i * 0.05, ease: EASE }}
              >
                <button
                  onClick={() => open(p)}
                  className="group grid w-full grid-cols-[auto_1fr] items-baseline gap-6 py-8 text-left md:gap-10 md:py-10"
                >
                  <time className="font-mono-accent w-20 shrink-0 text-[0.66rem] uppercase tracking-[0.2em] text-muted-foreground/60 md:w-24">
                    {year ?? ""}
                  </time>
                  <div>
                    <h4 className="font-serif text-2xl font-medium leading-snug text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary md:text-[1.7rem]">
                      {p.title}
                    </h4>
                    {p.description && (
                      <p className="mt-3 max-w-xl font-serif text-base italic leading-relaxed text-muted-foreground">
                        {p.description}
                      </p>
                    )}
                  </div>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default WritingSection;
