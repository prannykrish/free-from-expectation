import { motion } from "framer-motion";
import {
  EASE,
  SectionHeader,
  useOpenProject,
  yearOf,
  type Project,
} from "./_shared";

/**
 * FILM — cinematic, wide, image-forward.
 * Each entry is a full-width 21:9 still. Title + description sit in a
 * narrow caption block under the image, like a program note beneath a
 * projection. Slow, generous, gallery-like rhythm.
 */
const FilmSection = ({ projects }: { projects: Project[] }) => {
  const open = useOpenProject();
  if (projects.length === 0) return null;

  return (
    <section id="film" className="mb-40 md:mb-56">
      <SectionHeader
        eyebrow="Film"
        title="Filmmaking."
      />

      <div className="space-y-32 md:space-y-48">
        {projects.map((p, i) => {
          const image = p.cover_image_url ?? p.image_url;
          const year = yearOf(p.created_at);
          return (
            <motion.button
              key={p.id}
              onClick={() => open(p)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1.1, ease: EASE }}
              className="group block w-full text-left"
            >
              {/* Still */}
              <div className="relative overflow-hidden">
                {image ? (
                  <img
                    src={image}
                    alt={p.title}
                    loading="lazy"
                    className="aspect-[21/9] w-full object-cover opacity-[0.78] saturate-[0.8] transition-all duration-1000 ease-out group-hover:scale-[1.012] group-hover:opacity-100 group-hover:saturate-100"
                  />
                ) : (
                  <div className="flex aspect-[21/9] items-center justify-center bg-card/40 ring-1 ring-border/50">
                    <span className="font-serif text-6xl italic text-muted-foreground/40">
                      {p.title.charAt(0)}
                    </span>
                  </div>
                )}
                {/* Vignette / top-bottom fade so the still blends into the velvet */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-background/50" />
              </div>

              {/* Program note */}
              <div className="mt-10 flex items-baseline justify-between gap-6 md:mt-12">
                <div className="max-w-2xl">
                  <p className="font-mono-accent mb-3 text-[0.68rem] uppercase tracking-[0.3em] text-muted-foreground/60">
                    {String(i + 1).padStart(2, "0")} · Still
                  </p>
                  <h4 className="font-serif text-3xl font-medium leading-[1.1] text-foreground transition-colors duration-700 group-hover:text-primary md:text-5xl">
                    {p.title}
                  </h4>
                  {p.description && (
                    <p className="mt-5 max-w-xl font-serif text-base italic leading-relaxed text-muted-foreground md:text-lg">
                      {p.description}
                    </p>
                  )}
                </div>
                {year && (
                  <span className="font-mono-accent shrink-0 pt-2 text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground/60">
                    {year}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default FilmSection;
