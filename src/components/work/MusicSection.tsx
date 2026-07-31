import { motion } from "framer-motion";
import {
  EASE,
  SectionHeader,
  fadeUp,
  useOpenProject,
  yearOf,
  type Project,
} from "./_shared";

/**
 * MUSIC — rhythmic, structured, album-like.
 * Each entry is a row modeled on a tracklist / discography: square
 * artwork on the left, numbered track index, title, and runtime-style
 * year on the right. Repeating pattern creates the rhythm; hover
 * reveals a subtle underline that slides right like a needle drop.
 */
const MusicSection = ({ projects }: { projects: Project[] }) => {
  const open = useOpenProject();
  if (projects.length === 0) return null;

  return (
    <section id="music" className="mb-40 md:mb-56">
      <SectionHeader
        eyebrow="Music"
        title="Music."
      />

      <motion.ul {...fadeUp} className="max-w-3xl">
        {projects.map((p, i) => {
          const art = p.cover_image_url ?? p.image_url;
          const year = yearOf(p.created_at);
          const track = String(i + 1).padStart(2, "0");
          return (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
              className="border-t border-border/50 last:border-b"
            >
              <button
                onClick={() => open(p)}
                className="group grid w-full grid-cols-[auto_auto_1fr_auto] items-center gap-5 py-6 text-left md:gap-8 md:py-8"
              >
                {/* Track index */}
                <span className="font-mono-accent w-6 text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground/60 transition-colors duration-500 group-hover:text-primary md:w-8">
                  {track}
                </span>

                {/* Album art (square) */}
                <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-card/40 ring-1 ring-border/60 md:h-20 md:w-20">
                  {art ? (
                    <img
                      src={art}
                      alt=""
                      className="h-full w-full object-cover opacity-85 saturate-[0.85] transition-all duration-700 group-hover:scale-[1.04] group-hover:opacity-100 group-hover:saturate-100"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-lg italic text-muted-foreground/50">
                      ♪
                    </div>
                  )}
                </div>

                {/* Title + subtitle */}
                <div className="min-w-0">
                  <h4 className="truncate font-serif text-xl font-medium text-foreground transition-colors duration-500 group-hover:text-primary md:text-2xl">
                    {p.title}
                  </h4>
                  {p.description && (
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground md:text-[0.95rem]">
                      {p.description}
                    </p>
                  )}
                  {/* Needle-drop underline */}
                  <span className="mt-2 block h-px w-0 bg-primary/70 transition-all duration-700 group-hover:w-16" />
                </div>

                {/* Runtime-style year */}
                {year && (
                  <span className="font-mono-accent shrink-0 text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground/60">
                    {year}
                  </span>
                )}
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
};

export default MusicSection;
