import { useState, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import RichTextEditor from "@/components/RichTextEditor";
import { GripVertical, Trash2, Plus, Image, Film, Type, LayoutGrid } from "lucide-react";

export interface ContentBlock {
  id: string;
  type: "text" | "image" | "video" | "image-row";
  content: string; // HTML for text, URL for image/video, JSON array of URLs for image-row
  caption?: string;
}

interface BlockEditorProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}

const genId = () => crypto.randomUUID();

/* ─── Sortable Block Wrapper ─── */
const SortableBlock = ({
  block,
  onUpdate,
  onDelete,
}: {
  block: ContentBlock;
  onUpdate: (b: ContentBlock) => void;
  onDelete: () => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative rounded-xl border border-border bg-card p-3"
    >
      <div className="mb-2 flex items-center gap-2">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {block.type === "image-row" ? "Image Row" : block.type}
        </span>
        <button
          onClick={onDelete}
          className="ml-auto rounded p-1 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {block.type === "text" && (
        <RichTextEditor
          content={block.content}
          onChange={(html) => onUpdate({ ...block, content: html })}
        />
      )}

      {block.type === "image" && (
        <ImageBlockEditor block={block} onUpdate={onUpdate} />
      )}

      {block.type === "video" && (
        <div className="space-y-2">
          <Input
            placeholder="Paste YouTube, Vimeo, or direct video URL…"
            value={block.content}
            onChange={(e) => onUpdate({ ...block, content: e.target.value })}
            className="rounded-lg bg-background"
          />
          <Input
            placeholder="Caption (optional)"
            value={block.caption || ""}
            onChange={(e) => onUpdate({ ...block, caption: e.target.value })}
            className="rounded-lg bg-background"
          />
          {block.content && <VideoPreview url={block.content} />}
        </div>
      )}

      {block.type === "image-row" && (
        <ImageRowEditor block={block} onUpdate={onUpdate} />
      )}
    </div>
  );
};

/* ─── Image Block ─── */
const ImageBlockEditor = ({
  block,
  onUpdate,
}: {
  block: ContentBlock;
  onUpdate: (b: ContentBlock) => void;
}) => {
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    const path = `projects/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (!error) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(path);
      onUpdate({ ...block, content: publicUrl });
    }
    setUploading(false);
  };

  return (
    <div className="space-y-2">
      <Input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        className="rounded-lg bg-background"
      />
      <Input
        placeholder="Or paste image URL…"
        value={block.content}
        onChange={(e) => onUpdate({ ...block, content: e.target.value })}
        className="rounded-lg bg-background"
      />
      <Input
        placeholder="Caption (optional)"
        value={block.caption || ""}
        onChange={(e) => onUpdate({ ...block, caption: e.target.value })}
        className="rounded-lg bg-background"
      />
      {block.content && (
        <img src={block.content} alt="Preview" className="mt-1 max-h-48 rounded-lg object-cover" />
      )}
    </div>
  );
};

/* ─── Image Row (multiple images side-by-side) ─── */
const ImageRowEditor = ({
  block,
  onUpdate,
}: {
  block: ContentBlock;
  onUpdate: (b: ContentBlock) => void;
}) => {
  const [uploading, setUploading] = useState(false);
  let images: string[] = [];
  try {
    images = JSON.parse(block.content || "[]");
  } catch {
    images = [];
  }

  const upload = async (file: File) => {
    setUploading(true);
    const path = `projects/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (!error) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(path);
      const updated = [...images, publicUrl];
      onUpdate({ ...block, content: JSON.stringify(updated) });
    }
    setUploading(false);
  };

  const removeImage = (idx: number) => {
    const updated = images.filter((_, i) => i !== idx);
    onUpdate({ ...block, content: JSON.stringify(updated) });
  };

  return (
    <div className="space-y-2">
      <Input
        placeholder="Caption (optional)"
        value={block.caption || ""}
        onChange={(e) => onUpdate({ ...block, caption: e.target.value })}
        className="rounded-lg bg-background"
      />
      <div className="flex flex-wrap gap-2">
        {images.map((url, i) => (
          <div key={i} className="group/img relative">
            <img src={url} alt="" className="h-24 w-24 rounded-lg object-cover" />
            <button
              onClick={() => removeImage(i)}
              className="absolute -right-1 -top-1 rounded-full bg-destructive p-0.5 text-destructive-foreground opacity-0 transition-opacity group-hover/img:opacity-100"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <Input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        className="rounded-lg bg-background"
      />
    </div>
  );
};

/* ─── Video Preview ─── */
const VideoPreview = ({ url }: { url: string }) => {
  const youtubeMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);

  if (youtubeMatch) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${youtubeMatch[1]}`}
        className="aspect-video w-full rounded-lg"
        allowFullScreen
      />
    );
  }
  if (vimeoMatch) {
    return (
      <iframe
        src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
        className="aspect-video w-full rounded-lg"
        allowFullScreen
      />
    );
  }
  return (
    <video src={url} controls className="aspect-video w-full rounded-lg" />
  );
};

/* ─── Main Block Editor ─── */
const BlockEditor = ({ blocks, onChange }: BlockEditorProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      onChange(arrayMove(blocks, oldIndex, newIndex));
    }
  };

  const addBlock = (type: ContentBlock["type"]) => {
    const newBlock: ContentBlock = {
      id: genId(),
      type,
      content: type === "image-row" ? "[]" : "",
    };
    onChange([...blocks, newBlock]);
  };

  const updateBlock = useCallback(
    (updated: ContentBlock) => {
      onChange(blocks.map((b) => (b.id === updated.id ? updated : b)));
    },
    [blocks, onChange]
  );

  const deleteBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map((block) => (
            <SortableBlock
              key={block.id}
              block={block}
              onUpdate={updateBlock}
              onDelete={() => deleteBlock(block.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg gap-1.5"
          onClick={() => addBlock("text")}
        >
          <Type className="h-3.5 w-3.5" /> Text
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg gap-1.5"
          onClick={() => addBlock("image")}
        >
          <Image className="h-3.5 w-3.5" /> Image
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg gap-1.5"
          onClick={() => addBlock("video")}
        >
          <Film className="h-3.5 w-3.5" /> Video
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg gap-1.5"
          onClick={() => addBlock("image-row")}
        >
          <LayoutGrid className="h-3.5 w-3.5" /> Image Row
        </Button>
      </div>
    </div>
  );
};

export default BlockEditor;
export { VideoPreview };
