import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { VideoPreview } from "@/components/BlockEditor";
import type { ContentBlock } from "@/components/BlockEditor";
import type { Tables } from "@/integrations/supabase/types";

const RenderBlocks = ({ blocks }: { blocks: ContentBlock[] }) => (
  <div className="mt-12 space-y-10">
    {blocks.map((block) => {
      switch (block.type) {
        case "text":
          return (
            <div
              key={block.id}
              className="rich-text-content text-foreground"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          );
        case "image":
          return (
            <figure key={block.id} className="space-y-2">
              <img
                src={block.content}
                alt={block.caption || ""}
                className="w-full rounded-2xl object-cover"
                loading="lazy"
              />
              {block.caption && (
                <figcaption className="text-center text-sm text-muted-foreground italic">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        case "video":
          return (
            <figure key={block.id} className="space-y-2">
              <VideoPreview url={block.content} />
              {block.caption && (
                <figcaption className="text-center text-sm text-muted-foreground italic">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        case "image-row": {
          let images: string[] = [];
          try { images = JSON.parse(block.content || "[]"); } catch { images = []; }
          return (
            <figure key={block.id} className="space-y-2">
              <div className="flex flex-wrap gap-3 justify-center">
                {images.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt=""
                    className="h-32 rounded-xl object-cover md:h-40"
                    loading="lazy"
                  />
                ))}
              </div>
              {block.caption && (
                <figcaption className="text-center text-sm text-muted-foreground italic">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }
        default:
          return null;
      }
    })}
  </div>
);

const ProjectDetail = () => {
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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold text-primary">Not Found</h1>
          <Button variant="link" className="mt-4 text-primary" onClick={() => navigate("/")}>
            ← Back home
          </Button>
        </div>
      </div>
    );
  }

  let blocks: ContentBlock[] = [];
  let legacyHtml = "";
  try {
    const parsed = JSON.parse(project.detail_content || "[]");
    if (Array.isArray(parsed)) blocks = parsed;
  } catch {
    legacyHtml = project.detail_content || "";
  }

  return (
    <div className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          className="mb-8 rounded-full text-muted-foreground hover:text-primary"
          onClick={() => navigate("/")}
        >
          ← Back
        </Button>

        {project.image_url && (
          <div className="mb-8 overflow-hidden rounded-2xl">
            <img src={project.image_url} alt={project.title} className="w-full object-cover" />
          </div>
        )}

        <h1 className="font-serif text-4xl font-bold text-primary md:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{project.description}</p>

        {blocks.length > 0 && <RenderBlocks blocks={blocks} />}

        {legacyHtml && (
          <div
            className="rich-text-content mt-12 text-foreground"
            dangerouslySetInnerHTML={{ __html: legacyHtml }}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
