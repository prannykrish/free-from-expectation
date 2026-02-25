import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Tables } from "@/integrations/supabase/types";

interface ProjectsSectionProps {
  id: string;
  title: string;
  subtitle: string;
  category: "business" | "creative" | "athletic";
}

const ProjectsSection = ({ id, title, subtitle, category }: ProjectsSectionProps) => {
  const [projects, setProjects] = useState<Tables<"projects">[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from("projects")
      .select("*")
      .eq("category", category)
      .order("sort_order")
      .then(({ data }) => {
        if (data) setProjects(data);
      });
  }, [category]);

  return (
    <section id={id} className="min-h-screen px-4 py-24 md:pl-20">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif text-4xl font-bold text-primary md:text-5xl">
            {title}
          </h2>
          <p className="mt-3 text-muted-foreground">{subtitle}</p>
        </motion.div>

        {projects.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground italic">
            Content coming soon.
          </p>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <Card className="group overflow-hidden rounded-2xl border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                  {project.image_url && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={project.image_url}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  )}
                  {project.video_url && !project.image_url && (
                    <div className="aspect-video overflow-hidden">
                      <video
                        src={project.video_url}
                        className="h-full w-full object-cover"
                        muted
                        loop
                        playsInline
                        onMouseEnter={(e) => e.currentTarget.play()}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                      />
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="font-serif text-xl font-semibold text-foreground">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                      {project.description}
                    </p>
                    <Button
                      variant="link"
                      className="mt-4 h-auto p-0 text-primary"
                      onClick={() => navigate(`/project/${project.id}`)}
                    >
                      Read More →
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
