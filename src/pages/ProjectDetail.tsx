import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { parseBlocks } from "@/types/blocks";
import BlockCanvas from "@/components/blocks/BlockCanvas";
import PageLoader from "@/components/PageLoader";
import { findCreateSample } from "@/data/createSamples";
import { PaperShell, Mark, INK, INK_MUTED, HAIR, EASE } from "@/components/paper";

// Only the fields the project page renders — satisfied by a real `projects`
// row and by a front-end CreateSample.
type ProjectView = {
  title: string;
  description: string | null;
  category: string;
  subcategory: string | null;
  cover_image_url: string | null;
  detail_content: string | null;
  metadata: Json | null;
};

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectView | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    // Front-end sample works resolve without the database.
    const sample = findCreateSample(id);
    if (sample) {
      setProject({
        title: sample.title,
        description: sample.description,
        category: sample.category,
        subcategory: null,
        cover_image_url: sample.cover_image_url,
        detail_content: sample.detail_content,
        metadata: null,
      });
      setLoading(false);
      return;
    }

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
      <PaperShell>
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="text-center">
            <h1 className="text-4xl font-light md:text-5xl">Not found</h1>
            <Link to="/create" className="mt-8 inline-block transition-opacity duration-500 hover:opacity-60">
              <Mark>← Create</Mark>
            </Link>
          </div>
        </div>
      </PaperShell>
    );
  }

  const blocks = parseBlocks(project.metadata);

  return (
    <PaperShell>
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b" style={{ background: "#E8E1D2", borderColor: HAIR }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5 md:px-10">
          <Link to="/create" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← Create</Mark>
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-2xl px-6 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: EASE }}
        >
          <Mark>{project.category}</Mark>
          <h1 className="mt-5 text-4xl font-light leading-[1.06] tracking-[-0.01em] md:text-6xl">
            {project.title}
          </h1>
          {project.description && (
            <p className="mt-7 text-xl font-light italic leading-relaxed md:text-2xl" style={{ color: INK_MUTED }}>
              {project.description}
            </p>
          )}
        </motion.div>

        {project.cover_image_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.25 }}
            className="mt-14 overflow-hidden rounded-2xl md:mt-16"
          >
            <img src={project.cover_image_url} alt={project.title} className="w-full object-cover" />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.2, ease: EASE }}
          className="mt-14 md:mt-16"
        >
          {blocks.length > 0 ? (
            <BlockCanvas blocks={blocks} editable={false} />
          ) : project.detail_content ? (
            <div
              className="paper-prose rich-text-content text-lg font-light leading-relaxed"
              style={{ color: INK }}
              dangerouslySetInnerHTML={{ __html: project.detail_content }}
            />
          ) : (
            <p className="text-center text-sm font-light italic" style={{ color: INK_MUTED }}>
              More to come.
            </p>
          )}
        </motion.div>
      </article>
    </PaperShell>
  );
};

export default ProjectDetail;
