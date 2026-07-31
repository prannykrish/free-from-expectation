import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type BlogPost = Tables<"blog_posts">;

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/**
 * BLOG — minimal chronological list of writings. No cards, no search,
 * no category badges. Date on the left, title on the right, thin hairline
 * between entries. Looks like an index page in the back of a book.
 */
const BlogSection = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => {
        if (data) setPosts(data);
        setLoaded(true);
      });
  }, []);

  if (loaded && posts.length === 0) return null;

  return (
    <section
      id="journal"
      className="px-6 py-32 md:px-20 md:py-40"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16 md:mb-20"
        >
          <p className="mb-5 text-[0.68rem] uppercase tracking-[0.35em] text-primary/80">
            — Journal
          </p>
          <h3 className="font-serif text-3xl font-medium leading-tight text-foreground md:text-4xl">
            Thoughts.
          </h3>
        </motion.div>

        <ul className="max-w-3xl divide-y divide-border/50 border-y border-border/50">
          {posts.map((post, i) => (
            <motion.li
              key={post.id}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.55, delay: i * 0.04 }}
            >
              <button
                onClick={() => navigate(`/blog/${post.slug}`)}
                className="group grid w-full grid-cols-[auto_1fr] items-baseline gap-6 py-6 text-left md:gap-10 md:py-7"
              >
                <time className="font-mono-accent w-28 shrink-0 text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/70 md:w-36">
                  {formatDate(post.published_at)}
                </time>
                <div>
                  <h4 className="font-serif text-xl font-medium text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary md:text-2xl">
                    {post.title}
                  </h4>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-1 text-sm italic text-muted-foreground">
                      {post.excerpt}
                    </p>
                  )}
                </div>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BlogSection;
