import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/integrations/supabase/types";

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
            <img
              src={project.image_url}
              alt={project.title}
              className="w-full object-cover"
            />
          </div>
        )}

        <h1 className="font-serif text-4xl font-bold text-primary md:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{project.description}</p>

        {project.detail_content && (
          <div
            className="rich-text-content mt-12 text-foreground"
            dangerouslySetInnerHTML={{ __html: project.detail_content }}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
