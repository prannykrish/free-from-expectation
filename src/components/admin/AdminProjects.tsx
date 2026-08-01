import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

interface AdminProjectsProps {
  category: string;
}

const MEDIUM_BLURB: Record<string, string> = {
  film: "Stills, shorts, and projected thought.",
  music: "Compositions arranged around intention.",
  writing: "Words held long enough to mean something.",
};

const AdminProjects = ({ category }: AdminProjectsProps) => {
  const [projects, setProjects] = useState<Tables<"projects">[]>([]);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const load = useCallback(async () => {
    // Match both shapes: the new top-level category (category = film/music/writing)
    // AND legacy pieces stored as category = 'creative' with a subcategory.
    const { data } = await supabase
      .from("projects")
      .select("*")
      .or(`category.eq.${category},and(category.eq.creative,subcategory.eq.${category})`)
      .order("sort_order");
    if (data) setProjects(data);
    setLoaded(true);
  }, [category]);

  useEffect(() => {
    setLoaded(false);
    load();
  }, [load]);

  const handleCreate = async () => {
    const { data, error } = await supabase
      .from("projects")
      .insert({
        category,
        title: "Untitled",
        description: "",
        sort_order: projects.length,
        metadata: { blocks: [] },
      })
      .select()
      .single();

    if (error || !data) {
      toast({ title: "Couldn't create", variant: "destructive" });
      return;
    }
    navigate(`/admin/project/${data.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this piece from the archive?")) return;
    await supabase.from("projects").delete().eq("id", id);
    toast({ title: "Removed" });
    load();
  };

  return (
    <div>
      {/* Header row — medium label + New button */}
      <div className="mb-14 flex items-end justify-between gap-6 md:mb-20">
        <div>
          <p className="admin-label mb-3">— {category}</p>
          <h2 className="font-serif text-3xl font-medium leading-tight text-foreground md:text-4xl">
            {MEDIUM_BLURB[category] ?? "Selected pieces."}
          </h2>
        </div>
        <button onClick={handleCreate} className="admin-button-primary shrink-0">
          + New piece
        </button>
      </div>

      {loaded && projects.length === 0 ? (
        <p className="border-y border-border/50 py-20 text-center font-serif text-base italic text-muted-foreground">
          Nothing kept yet.
        </p>
      ) : (
        <ul className="divide-y divide-border/50 border-y border-border/50">
          {projects.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.03 }}
            >
              <div className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-7 md:gap-8 md:py-8">
                {/* Index */}
                <span className="font-mono-accent w-8 text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/60 md:w-10">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Title + description — click to edit */}
                <button
                  onClick={() => navigate(`/admin/project/${p.id}/edit`)}
                  className="min-w-0 text-left"
                >
                  <h3 className="truncate font-serif text-xl font-medium text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary md:text-2xl">
                    {p.title}
                  </h3>
                  {p.description && (
                    <p className="mt-1 line-clamp-1 text-sm font-light text-muted-foreground md:text-[0.95rem]">
                      {p.description}
                    </p>
                  )}
                </button>

                {/* Actions — fade in on row hover */}
                <div className="flex shrink-0 items-center gap-6 opacity-60 transition-opacity duration-500 group-hover:opacity-100">
                  <button
                    onClick={() => navigate(`/admin/project/${p.id}/edit`)}
                    className="admin-button"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="admin-button-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminProjects;
