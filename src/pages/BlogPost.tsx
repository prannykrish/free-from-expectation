import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "@/integrations/supabase/types";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Tables<"blog_posts"> | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!slug) return;
    supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .single()
      .then(({ data }) => {
        setPost(data);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold text-primary">Post Not Found</h1>
          <Button variant="link" className="mt-4 text-primary" onClick={() => navigate("/")}>
            ← Back home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <article className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          className="mb-8 rounded-full text-muted-foreground hover:text-primary"
          onClick={() => navigate("/")}
        >
          ← Back
        </Button>

        {post.cover_image_url && (
          <div className="mb-8 overflow-hidden rounded-2xl">
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="w-full object-cover"
            />
          </div>
        )}

        <Badge variant="secondary" className="mb-4 rounded-full">
          {post.category}
        </Badge>

        <h1 className="font-serif text-4xl font-bold text-primary md:text-5xl">
          {post.title}
        </h1>

        <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
          <span>By Pranav Krishnan</span>
          {post.published_at && (
            <>
              <span>·</span>
              <time>
                {new Date(post.published_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </>
          )}
        </div>

        <div
          className="rich-text-content mt-12 text-foreground"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </div>
    </article>
  );
};

export default BlogPost;
