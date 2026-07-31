import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import PageLoader from "@/components/PageLoader";

const ProjectRead = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Tables<"projects"> | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        setProject(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <PageLoader />;

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-serif text-4xl font-medium text-foreground md:text-5xl">
            Not found
          </h1>
          <button
            onClick={() => navigate("/")}
            className="mt-8 text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary"
          >
            ← Back home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 md:px-20">
      {/* Top bar */}
      <div className="pt-10 md:pt-14">
        <button
          onClick={() => navigate(`/project/${id}`)}
          className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors duration-500 hover:text-primary"
        >
          ← Back to project
        </button>
      </div>

      <article className="mx-auto max-w-2xl py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-6 text-[0.68rem] uppercase tracking-[0.3em] text-primary/80">
            — {project.category ?? "Writing"}
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-tight text-foreground md:text-6xl">
            {project.title}
          </h1>
          {project.description && (
            <p className="mt-8 font-serif text-lg italic leading-relaxed text-muted-foreground md:text-xl">
              {project.description}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 md:mt-24"
        >
          {project.detail_content ? (
            <div
              className="rich-text-content text-lg leading-relaxed text-foreground"
              dangerouslySetInnerHTML={{ __html: project.detail_content }}
            />
          ) : (
            <p className="font-serif text-sm italic text-muted-foreground">
              The page is still being written.
            </p>
          )}
        </motion.div>
      </article>
    </div>
  );
};

export default ProjectRead;
