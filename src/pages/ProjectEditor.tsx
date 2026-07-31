import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useImageUpload } from "@/hooks/useImageUpload";
import type { Tables } from "@/integrations/supabase/types";
import type { ContentBlock } from "@/types/blocks";
import { parseBlocks } from "@/types/blocks";
import BlockCanvas from "@/components/blocks/BlockCanvas";

const LEGACY_CREATIVE_SUBS = [
  { value: "", label: "—" },
  { value: "film", label: "Film" },
  { value: "music", label: "Music" },
  { value: "writing", label: "Writing" },
];

const ProjectEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { upload, uploading } = useImageUpload();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [project, setProject] = useState<Tables<"projects"> | null>(null);

  // Editable fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);

  // Auth
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        navigate("/admin/login");
        return;
      }
      const { data } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });
      if (!data) {
        navigate("/admin/login");
        return;
      }
    };
    checkAuth();
  }, [navigate]);

  // Load project
  useEffect(() => {
    if (!id) return;
    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          toast({ title: "Piece not found", variant: "destructive" });
          navigate("/admin");
          return;
        }
        setProject(data);
        setTitle(data.title);
        setDescription(data.description ?? "");
        setImageUrl(data.image_url || "");
        setCoverImageUrl(data.cover_image_url || "");
        setSubcategory(data.subcategory || "");
        setBlocks(parseBlocks(data.metadata));
        setLoading(false);
      });
  }, [id, navigate, toast]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) setImageUrl(url);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) setCoverImageUrl(url);
  };

  const handleSave = useCallback(async () => {
    if (!id) return;
    setSaving(true);

    const payload = {
      title,
      description,
      image_url: imageUrl || null,
      cover_image_url: coverImageUrl || null,
      subcategory: subcategory || null,
      metadata: { blocks },
    };

    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    if (error) {
      toast({ title: "Couldn't save", variant: "destructive" });
    } else {
      toast({ title: "Saved" });
    }
    setSaving(false);
  }, [id, title, description, imageUrl, coverImageUrl, subcategory, blocks, toast]);

  // Ctrl+S / Cmd+S to save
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
        <p className="font-serif text-sm italic text-muted-foreground">
          Loading the piece…
        </p>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="min-h-screen px-6 md:px-20">
      {/* Top bar */}
      <div className="flex items-center justify-between pt-10 md:pt-14">
        <Link to="/admin" className="admin-button">
          ← To the archive
        </Link>
        <div className="flex items-center gap-8">
          <span className="admin-label hidden md:inline">⌘S to save</span>
          <button
            onClick={handleSave}
            disabled={saving}
            className="admin-button-primary"
          >
            {saving ? "Saving…" : "Save →"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="admin-label mb-3">
            — Editing · {project.category ?? "piece"}
          </p>

          {/* Title — oversized serif input */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title of the piece…"
            className="admin-field-serif block w-full !text-4xl md:!text-6xl"
          />

          {/* Description — italic serif textarea */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="One line — the shape of it…"
            rows={2}
            className="admin-textarea mt-10 block w-full font-serif italic md:text-lg"
          />
        </motion.div>

        {/* Cover image — wide band */}
        <div className="mt-16 md:mt-20">
          <p className="admin-label mb-4">— Cover still</p>
          {coverImageUrl ? (
            <div className="group relative overflow-hidden">
              <img
                src={coverImageUrl}
                alt="Cover"
                className="aspect-[3/1] w-full object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100"
              />
              <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-background/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <label className="cursor-pointer text-[0.66rem] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-primary">
                  Replace
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverUpload}
                    disabled={uploading}
                  />
                </label>
                <button
                  onClick={() => setCoverImageUrl("")}
                  className="text-[0.66rem] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-destructive"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label className="flex aspect-[3/1] cursor-pointer items-center justify-center border border-dashed border-border/60 transition-colors hover:border-primary/60">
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

        {/* Secondary fields — logo + legacy subcategory */}
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-[auto_1fr] md:gap-16">
          <div>
            <p className="admin-label mb-4">— Mark</p>
            {imageUrl ? (
              <div className="group relative h-24 w-24">
                <img
                  src={imageUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-90 transition-opacity duration-500 ring-1 ring-border/60 group-hover:opacity-100"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/85 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <label className="cursor-pointer text-[0.6rem] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-primary">
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                  </label>
                  <button
                    onClick={() => setImageUrl("")}
                    className="text-[0.6rem] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-destructive"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex h-24 w-24 cursor-pointer items-center justify-center border border-dashed border-border/60 text-center transition-colors hover:border-primary/60">
                <span className="admin-label leading-tight">
                  +<br />Mark
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          {/* Legacy subcategory — only for projects still in the old `creative` bucket */}
          {project.category === "creative" && (
            <div>
              <label className="admin-label">— Legacy subcategory</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="admin-field mt-2 block w-full"
              >
                {LEGACY_CREATIVE_SUBS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-background text-foreground"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-[0.7rem] font-light italic text-muted-foreground/60">
                This project still lives under the old <code>creative</code>{" "}
                category. Consider migrating it to a top-level medium.
              </p>
            </div>
          )}
        </div>

        {/* Block canvas */}
        <div className="mt-24 md:mt-32">
          <p className="admin-label mb-6">— Body</p>
          <BlockCanvas blocks={blocks} editable={true} onChange={setBlocks} />
        </div>
      </div>
    </div>
  );
};

export default ProjectEditor;
