import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import RichTextEditor from "@/components/RichTextEditor";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type BlogPost = Tables<"blog_posts">;

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AdminBlog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("general");
  const [coverUrl, setCoverUrl] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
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

  const resetForm = () => {
    setTitle("");
    setSlug("");
    setExcerpt("");
    setCategory("general");
    setCoverUrl("");
    setContent("");
    setPublished(false);
    setEditing(null);
  };

  const openNew = () => {
    resetForm();
    setOpen(true);
  };

  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setTitle(p.title);
    setSlug(p.slug);
    setExcerpt(p.excerpt || "");
    setCategory(p.category);
    setCoverUrl(p.cover_image_url || "");
    setContent(p.content);
    setPublished(p.published);
    setOpen(true);
  };

  const generateSlug = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editing) setSlug(generateSlug(val));
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `blog/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", variant: "destructive" });
    } else {
      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(path);
      setCoverUrl(publicUrl);
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      title,
      slug,
      excerpt: excerpt || null,
      category,
      cover_image_url: coverUrl || null,
      content,
      published,
      published_at: published ? new Date().toISOString() : null,
    };

    if (editing) {
      const { error } = await supabase
        .from("blog_posts")
        .update(payload)
        .eq("id", editing.id);
      if (error) {
        toast({
          title: "Couldn't update",
          description: error.message,
          variant: "destructive",
        });
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("blog_posts").insert(payload);
      if (error) {
        toast({
          title: "Couldn't create",
          description: error.message,
          variant: "destructive",
        });
        setSaving(false);
        return;
      }
    }

    toast({ title: editing ? "Updated" : "Kept" });
    setOpen(false);
    resetForm();
    setSaving(false);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this entry from the journal?")) return;
    await supabase.from("blog_posts").delete().eq("id", id);
    toast({ title: "Removed" });
    load();
  };

  return (
    <div>
      {/* Header row */}
      <div className="mb-14 flex items-end justify-between gap-6 md:mb-20">
        <div>
          <p className="admin-label mb-3">— Journal</p>
          <h2 className="font-serif text-3xl font-medium leading-tight text-foreground md:text-4xl">
            Passing thoughts, kept in ink.
          </h2>
        </div>
        <button onClick={openNew} className="admin-button-primary shrink-0">
          + New entry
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
                <time className="font-mono-accent w-28 shrink-0 text-[0.66rem] uppercase tracking-[0.2em] text-muted-foreground/60 md:w-36">
                  {formatDate(p.published_at ?? p.created_at)}
                </time>

                <button
                  onClick={() => openEdit(p)}
                  className="min-w-0 text-left"
                >
                  <div className="flex items-baseline gap-3">
                    <h3 className="truncate font-serif text-xl font-medium text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary md:text-2xl">
                      {p.title}
                    </h3>
                    {!p.published && (
                      <span className="admin-label shrink-0 text-muted-foreground/50">
                        · Draft
                      </span>
                    )}
                  </div>
                  {p.excerpt && (
                    <p className="mt-1 line-clamp-1 text-sm font-light italic text-muted-foreground">
                      {p.excerpt}
                    </p>
                  )}
                </button>

                <div className="flex shrink-0 items-center gap-6 opacity-60 transition-opacity duration-500 group-hover:opacity-100">
                  <button onClick={() => openEdit(p)} className="admin-button">
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="admin-button-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      {/* Edit dialog — restyled to match the admin system */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) resetForm();
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-none border-border/60 bg-background p-8 md:p-12">
          <DialogHeader className="mb-10">
            <p className="admin-label mb-3">
              — {editing ? "Revising" : "New entry"}
            </p>
            <DialogTitle className="font-serif text-3xl font-medium leading-tight text-foreground md:text-4xl">
              {editing ? "Edit the entry." : "Write a new one."}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-10">
            <div>
              <label className="admin-label">Title</label>
              <input
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="admin-field-serif mt-2 block w-full"
                placeholder="The title…"
              />
            </div>

            <div>
              <label className="admin-label">Slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="admin-field mt-2 block w-full"
                placeholder="url-slug"
              />
            </div>

            <div>
              <label className="admin-label">Excerpt</label>
              <input
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="admin-field mt-2 block w-full"
                placeholder="A single line of preview…"
              />
            </div>

            <div>
              <label className="admin-label">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="admin-field mt-2 block w-full"
                placeholder="e.g. reflection, field notes"
              />
            </div>

            <div>
              <label className="admin-label">Cover image</label>
              <div className="mt-3">
                {coverUrl ? (
                  <div className="group relative">
                    <img
                      src={coverUrl}
                      alt="Cover"
                      className="aspect-[16/9] w-full object-cover ring-1 ring-border/60"
                    />
                    <label className="absolute bottom-3 right-3 cursor-pointer bg-background/80 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.25em] text-muted-foreground backdrop-blur-sm transition-colors hover:text-primary">
                      Replace
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCoverUpload}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                ) : (
                  <label className="flex aspect-[16/9] cursor-pointer items-center justify-center border border-dashed border-border/60 transition-colors hover:border-primary/60">
                    <span className="admin-label">
                      {uploading ? "Uploading…" : "+ Upload cover"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverUpload}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="admin-label">Body</label>
              <div className="mt-3 border border-border/60">
                <RichTextEditor content={content} onChange={setContent} />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-8">
              <div className="flex items-center gap-4">
                <Switch
                  checked={published}
                  onCheckedChange={setPublished}
                  className="data-[state=checked]:bg-primary"
                />
                <span className="admin-label">
                  {published ? "Published" : "Draft"}
                </span>
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="admin-button-primary"
              >
                {saving
                  ? "Keeping…"
                  : editing
                  ? "Save changes →"
                  : "Keep entry →"}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminBlog;
