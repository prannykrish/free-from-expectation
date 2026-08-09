import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type BlogPost = Tables<"blog_posts">;

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const AdminBlog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPosts(data);
    setLoaded(true);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    const { data, error } = await supabase
      .from("blog_posts")
      .insert({
        title: "Untitled",
        slug: `untitled-${Date.now()}`,
        content: "",
        excerpt: "",
        category: "general",
        published: false,
        metadata: { blocks: [] },
      })
      .select()
      .single();
    if (error || !data) {
      toast({ title: "Couldn't create", description: error?.message, variant: "destructive" });
      return;
    }
    navigate(`/admin/blog/${data.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await supabase.from("blog_posts").delete().eq("id", id);
    toast({ title: "Deleted" });
    load();
  };

  return (
    <div>
      <div className="mb-14 flex items-end justify-between gap-6 md:mb-20">
        <div>
          <p className="admin-label mb-3">— Journal</p>
          <h2 className="font-serif text-3xl font-medium leading-tight text-foreground md:text-4xl">
            Everything I'm writing down.
          </h2>
        </div>
        <button onClick={handleCreate} className="admin-button-primary shrink-0">
          + New post
        </button>
      </div>

      {loaded && posts.length === 0 ? (
        <p className="border-y border-border/50 py-20 text-center font-serif text-base italic text-muted-foreground">
          Nothing written yet.
        </p>
      ) : (
        <ul className="divide-y divide-border/50 border-y border-border/50">
          {posts.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.03 }}
            >
              <div className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-7 md:gap-8 md:py-8">
                <span className="font-mono-accent w-8 text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/60 md:w-10">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <button
                  onClick={() => navigate(`/admin/blog/${p.id}/edit`)}
                  className="min-w-0 text-left"
                >
                  <div className="flex items-center gap-3">
                    <h3 className="truncate font-serif text-xl font-medium text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary md:text-2xl">
                      {p.title}
                    </h3>
                    <span
                      className="shrink-0 text-[0.58rem] uppercase tracking-[0.22em]"
                      style={{ color: p.published ? undefined : "hsl(var(--muted-foreground))" }}
                    >
                      {p.published ? (
                        <span className="text-primary">● live</span>
                      ) : (
                        <span className="text-muted-foreground/60">○ draft</span>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm font-light text-muted-foreground md:text-[0.95rem]">
                    {p.excerpt || "No excerpt"} · {formatDate(p.published_at ?? p.created_at)}
                  </p>
                </button>

                <div className="flex shrink-0 items-center gap-6 opacity-60 transition-opacity duration-500 group-hover:opacity-100">
                  <button onClick={() => navigate(`/admin/blog/${p.id}/edit`)} className="admin-button">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="admin-button-danger">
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

export default AdminBlog;
