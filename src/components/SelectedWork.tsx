import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Project } from "@/components/work/_shared";
import FilmSection from "@/components/work/FilmSection";
import MusicSection from "@/components/work/MusicSection";
import WritingSection from "@/components/work/WritingSection";

/**
 * Coordinator. Fetches once, partitions by medium, and hands off to three
 * distinctly-shaped section components. No overarching intro — each medium
 * introduces itself. Dual-shape filter catches both new top-level categories
 * (category=film|music|writing) and legacy data stored as creative
 * subcategories (category=creative, subcategory=film|music|writing).
 */
const SelectedWork = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase
      .from("projects")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        if (data) setProjects(data);
        setLoaded(true);
      });
  }, []);

  const film = projects.filter(
    (p) =>
      p.category === "film" ||
      (p.category === "creative" && p.subcategory === "film")
  );
  const music = projects.filter(
    (p) =>
      p.category === "music" ||
      (p.category === "creative" && p.subcategory === "music")
  );
  const writing = projects.filter(
    (p) =>
      p.category === "writing" ||
      p.subcategory === "writing"
  );

  const total = film.length + music.length + writing.length;

  return (
    <section id="work" className="px-6 pb-24 pt-24 md:px-20 md:pb-32 md:pt-32">
      <div className="mx-auto max-w-5xl">
        {loaded && total === 0 ? (
          <p className="py-24 text-center font-serif text-base italic text-muted-foreground">
            The archive is quiet, for now.
          </p>
        ) : (
          <>
            <FilmSection projects={film} />
            <MusicSection projects={music} />
            <WritingSection projects={writing} />
          </>
        )}
      </div>
    </section>
  );
};

export default SelectedWork;
