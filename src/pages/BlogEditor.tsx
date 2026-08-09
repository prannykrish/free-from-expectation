import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Switch } from "@/components/ui/switch";
import type { ContentBlock } from "@/types/blocks";
import { parseBlocks, generateBlockId } from "@/types/blocks";
import BlockCanvas from "@/components/blocks/BlockCanvas";

/**
 * Full-page block editor for a blog post — same drag-and-drop block canvas the
 * projects use (image, carousel, collage, video, embed, spotify, text …). Body
 * lives in `metadata.blocks`; the legacy HTML `content` is migrated into a text
 * block on first open so nothing is lost.
 */
const BlogEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { upload, uploading } = useImageUpload();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("general");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [published, setPublished] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);

  useEffect(() => {
    const run = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return navigate("/admin/login");
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!isAdmin) return navigate("/admin/login");

      if (!id) return;
      const { data, error } = await supabase.from("blog_posts").select("*").eq("id", id).single();
      if (error || !data) {
        toast({ title: "Post not found", variant: "destructive" });
        return navigate("/admin");
      }
      setTitle(data.title);
      setSlug(data.slug);
      setExcerpt(data.excerpt ?? "");
      setCategory(data.category);
      setCoverImageUrl(data.cover_image_url ?? "");
      setPublished(data.published);
      setPublishedAt(data.published_at);

      let parsed = parseBlocks(data.metadata);
      // Migrate an existing HTML body into a single editable text block.
      if (parsed.length === 0 && data.content && data.content !== "<p></p>") {
        parsed = [{ id: generateBlockId(), type: "text", data: { html: data.content }, width: "full" }];
      }
      setBlocks(parsed);
      setLoading(false);
    };
    run();
  }, [id, navigate, toast]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) setCoverImageUrl(url);
  };

  const handleSave = useCallback(async () => {
    if (!id) return;
    setSaving(true);
    const nextPublishedAt = published ? publishedAt ?? new Date().toISOString() : null;
    const { error } = await supabase
      .from("blog_posts")
      .update({
        title,
        slug: slug.trim(),
        excerpt: excerpt || null,
        category: category || "general",
        cover_image_url: coverImageUrl || null,
        published,
        published_at: nextPublishedAt,
        metadata: { blocks },
      })
      .eq("id", id);
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save", description: error.message, variant: "destructive" });
      return;
    }
    setPublishedAt(nextPublishedAt);
    toast({ title: "Saved" });
  }, [id, title, slug, excerpt, category, coverImageUrl, published, publishedAt, blocks, toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-serif text-sm italic text-muted-foreground">Loading the post…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 md:px-20">
      <div className="flex items-center justify-between pt-10 md:pt-14">
        <Link to="/admin" className="admin-button">← To the journal</Link>
        <div className="flex items-center gap-8">
          <span className="admin-label hidden md:inline">⌘S to save</span>
          <button onClick={handleSave} disabled={saving} className="admin-button-primary">
            {saving ? "Saving…" : "Save →"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl py-16 md:py-24">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <p className="admin-label mb-3">— Editing · journal</p>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title…"
            className="admin-field-serif block w-full !text-4xl md:!text-6xl"
          />
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Excerpt — one or two lines that set up the story…"
            rows={2}
            className="admin-textarea mt-8 block w-full font-serif italic md:text-lg"
          />
        </motion.div>

        {/* Meta row: slug · category · published */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <label className="admin-label">Slug (the URL)</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} className="admin-field mt-2 block w-full" />
          </div>
          <div>
            <label className="admin-label">Category (a topic chip)</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} className="admin-field mt-2 block w-full" />
          </div>
          <div>
            <label className="admin-label">Published</label>
            <div className="mt-3 flex items-center gap-3">
              <Switch checked={published} onCheckedChange={setPublished} />
              <span className="text-sm font-light text-muted-foreground">
                {published ? "Live" : "Draft"}
              </span>
            </div>
          </div>
        </div>

        {/* Cover image */}
        <div className="mt-14">
          <p className="admin-label mb-4">— Cover image</p>
          {coverImageUrl ? (
            <div className="group relative overflow-hidden rounded-xl">
              <img src={coverImageUrl} alt="Cover" className="aspect-[16/9] w-full object-cover" />
              <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-background/80 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <label className="admin-button cursor-pointer">
                  Replace
                  <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploading} />
                </label>
                <button onClick={() => setCoverImageUrl("")} className="admin-button-danger">Remove</button>
              </div>
            </div>
          ) : (
            <label className="flex aspect-[16/9] cursor-pointer items-center justify-center rounded-xl border border-dashed border-border/60 transition-colors hover:border-primary/60">
              <span className="admin-label">{uploading ? "Uploading…" : "+ Upload cover"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploading} />
            </label>
          )}
        </div>

        {/* Block canvas — the body */}
        <div className="mt-20 md:mt-28">
          <p className="admin-label mb-6">— Body</p>
          <BlockCanvas blocks={blocks} editable={true} onChange={setBlocks} />
        </div>
      </div>
    </div>
  );
};

export default BlogEditor;
