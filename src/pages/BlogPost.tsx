import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { findJournalSample } from "@/data/journalSamples";
import PageLoader from "@/components/PageLoader";
import { PaperShell, Mark, INK, INK_MUTED, HAIR, EASE } from "@/components/paper";

// Only the fields the post page actually renders — satisfied by both a real
// `blog_posts` row and a front-end JournalSample.
type PostView = {
  title: string;
  category: string;
  published_at: string | null;
  cover_image_url: string | null;
  content: string;
};

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostView | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!slug) return;

    // Front-end demo entries resolve without touching the database.
    const sample = findJournalSample(slug);
    if (sample) {
      setPost(sample);
      setLoading(false);
      return;
    }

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

  if (loading) return <PageLoader />;

  if (!post) {
    return (
      <PaperShell>
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="text-center">
            <h1 className="text-4xl font-light md:text-5xl">Not found</h1>
            <button
              onClick={() => navigate("/journal")}
              className="mt-8 transition-opacity duration-500 hover:opacity-60"
            >
              <Mark>← The Journal</Mark>
            </button>
          </div>
        </div>
      </PaperShell>
    );
  }

  return (
    <PaperShell>
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b" style={{ background: "#E8E1D2", borderColor: HAIR }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5 md:px-10">
          <Link to="/journal" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← The Journal</Mark>
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-2xl px-6 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: EASE }}
        >
          <Mark>{post.category}</Mark>
          <h1 className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-5xl">
            {post.title}
          </h1>

          <div className="mt-7 flex items-center gap-3">
            <Mark>Pranav Krishnan</Mark>
            {post.published_at && (
              <>
                <span style={{ color: INK_MUTED }}>·</span>
                <Mark>{formatDate(post.published_at)}</Mark>
              </>
            )}
          </div>
        </motion.div>

        {post.cover_image_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.25 }}
            className="mt-14 overflow-hidden rounded-2xl md:mt-16"
          >
            <img src={post.cover_image_url} alt={post.title} className="w-full object-cover" />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.2, ease: EASE }}
          className="mt-14 md:mt-16"
        >
          <div
            className="paper-prose rich-text-content text-lg font-light leading-relaxed"
            style={{ color: INK }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </motion.div>
      </article>
    </PaperShell>
  );
};

export default BlogPost;
