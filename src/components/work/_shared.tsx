import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { Tables } from "@/integrations/supabase/types";

export type Project = Tables<"projects">;

/**
 * Shared easing + duration — keeps the motion system coherent across every
 * section so variation comes from *layout*, not from animation style.
 */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const DURATION = 0.9;

/**
 * Subtle fade-up props used by every section's wrapper.
 */
export const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: DURATION, ease: EASE },
};

/**
 * Eyebrow + heading pair. Every section uses this so the rhythm is identical
 * even as the content layouts below diverge.
 */
export const SectionHeader = ({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) => (
  <motion.div {...fadeUp} className="mb-14 md:mb-20">
    <p className="mb-5 text-[0.68rem] uppercase tracking-[0.35em] text-primary/80">
      — {eyebrow}
    </p>
    <h3 className="max-w-2xl font-serif text-3xl font-medium leading-[1.15] text-foreground md:text-4xl">
      {title}
    </h3>
  </motion.div>
);

/**
 * Centralized routing so that writing entries open the reader view and the
 * rest open the standard detail page.
 */
export const useOpenProject = () => {
  const navigate = useNavigate();
  return (p: Project) => {
    if (
      (p.category === "writing" || p.subcategory === "writing") &&
      p.detail_content
    ) {
      navigate(`/project/${p.id}/read`);
    } else {
      navigate(`/project/${p.id}`);
    }
  };
};

export const yearOf = (iso: string | null | undefined) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.getFullYear();
};
