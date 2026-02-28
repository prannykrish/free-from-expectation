import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import BlockEditor, { type ContentBlock } from "@/components/BlockEditor";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

interface AdminProjectsProps {
  category: "business" | "creative" | "athletic";
}

const AdminProjects = ({ category }: AdminProjectsProps) => {
  const [projects, setProjects] = useState<Tables<"projects">[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tables<"projects"> | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [sortOrder, setSortOrder] = useState(0);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("category", category)
      .order("sort_order");
    if (data) setProjects(data);
  };

  useEffect(() => { load(); }, [category]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImageUrl("");
    setVideoUrl("");
    setBlocks([]);
    setSortOrder(0);
    setEditing(null);
  };

  const openEdit = (p: Tables<"projects">) => {
    setEditing(p);
    setTitle(p.title);
    setDescription(p.description);
    setImageUrl(p.image_url || "");
    setVideoUrl(p.video_url || "");
    try {
      setBlocks(JSON.parse(p.detail_content || "[]"));
    } catch {
      // Legacy HTML content — wrap in a single text block
      setBlocks(p.detail_content ? [{ id: crypto.randomUUID(), type: "text", content: p.detail_content }] : []);
    }
    setSortOrder(p.sort_order);
    setOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `projects/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", variant: "destructive" });
    } else {
      const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(path);
      setImageUrl(publicUrl);
    }
    setUploading(false);
  };

  const handleSave = async () => {
    const payload = {
      category,
      title,
      description,
      image_url: imageUrl || null,
      video_url: videoUrl || null,
      detail_content: JSON.stringify(blocks),
      sort_order: sortOrder,
    };

    if (editing) {
      const { error } = await supabase.from("projects").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Error updating", variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("projects").insert(payload);
      if (error) { toast({ title: "Error creating", variant: "destructive" }); return; }
    }

    toast({ title: editing ? "Updated!" : "Created!" });
    setOpen(false);
    resetForm();
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    await supabase.from("projects").delete().eq("id", id);
    toast({ title: "Deleted" });
    load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-foreground capitalize">{category} Projects</h2>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl">Add Project</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-serif">{editing ? "Edit" : "New"} Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl bg-card" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl bg-card" />
              </div>
              <div className="space-y-2">
                <Label>Image</Label>
                <Input type="file" accept="image/*" onChange={handleImageUpload} className="rounded-xl bg-card" disabled={uploading} />
                {imageUrl && <img src={imageUrl} alt="Preview" className="mt-2 h-32 rounded-xl object-cover" />}
              </div>
              <div className="space-y-2">
                <Label>Video URL (optional)</Label>
                <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className="rounded-xl bg-card" placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="rounded-xl bg-card" />
              </div>
              <div className="space-y-2">
                <Label>Detail Page Content (successes, failures, lessons, stories)</Label>
                <RichTextEditor content={detailContent} onChange={setDetailContent} />
              </div>
              <Button onClick={handleSave} className="w-full rounded-xl">
                {editing ? "Update" : "Create"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {projects.length === 0 ? (
        <p className="text-muted-foreground italic">No projects yet. Add one above.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Card key={p.id} className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-lg">{p.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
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

export default AdminProjects;
