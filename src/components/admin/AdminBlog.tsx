import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import RichTextEditor from "@/components/RichTextEditor";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

const AdminBlog = () => {
  const [posts, setPosts] = useState<Tables<"blog_posts">[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tables<"blog_posts"> | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("general");
  const [coverUrl, setCoverUrl] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPosts(data);
  };

  useEffect(() => { load(); }, []);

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

  const openEdit = (p: Tables<"blog_posts">) => {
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
    t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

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
      const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(path);
      setCoverUrl(publicUrl);
    }
    setUploading(false);
  };

  const handleSave = async () => {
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
      const { error } = await supabase.from("blog_posts").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Error updating", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("blog_posts").insert(payload);
      if (error) { toast({ title: "Error creating", description: error.message, variant: "destructive" }); return; }
    }

    toast({ title: editing ? "Updated!" : "Created!" });
    setOpen(false);
    resetForm();
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await supabase.from("blog_posts").delete().eq("id", id);
    toast({ title: "Deleted" });
    load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-foreground">Blog Posts</h2>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl">New Post</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-serif">{editing ? "Edit" : "New"} Post</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => handleTitleChange(e.target.value)} className="rounded-xl bg-card" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded-xl bg-card" />
              </div>
              <div className="space-y-2">
                <Label>Excerpt</Label>
                <Input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="rounded-xl bg-card" placeholder="Brief summary..." />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl bg-card" placeholder="e.g. technology, philosophy" />
              </div>
              <div className="space-y-2">
                <Label>Cover Image</Label>
                <Input type="file" accept="image/*" onChange={handleCoverUpload} className="rounded-xl bg-card" disabled={uploading} />
                {coverUrl && <img src={coverUrl} alt="Cover" className="mt-2 h-32 rounded-xl object-cover" />}
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <RichTextEditor content={content} onChange={setContent} />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={published} onCheckedChange={setPublished} />
                <Label>Published</Label>
              </div>
              <Button onClick={handleSave} className="w-full rounded-xl">
                {editing ? "Update" : "Create"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {posts.length === 0 ? (
        <p className="text-muted-foreground italic">No posts yet. Create one above.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((p) => (
            <Card key={p.id} className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-lg">{p.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {p.published ? "Published" : "Draft"} · {p.category}
                </p>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-lg" onClick={() => openEdit(p)}>
                    Edit
                  </Button>
                  <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => handleDelete(p.id)}>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBlog;
