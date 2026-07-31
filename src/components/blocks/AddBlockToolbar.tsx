import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Type, ImagePlus, Images, Link, Video, Heading, SeparatorHorizontal, Music, BookOpen, LayoutGrid, Plus, Minus } from "lucide-react";
import type { ContentBlock } from "@/types/blocks";

interface Props {
  onAdd: (type: ContentBlock["type"]) => void;
  floating?: boolean;
}

const BLOCK_TYPES: { type: ContentBlock["type"]; label: string; icon: React.ReactNode }[] = [
  { type: "text", label: "Text", icon: <Type className="h-4 w-4" /> },
  { type: "image", label: "Image", icon: <ImagePlus className="h-4 w-4" /> },
  { type: "carousel", label: "Carousel", icon: <Images className="h-4 w-4" /> },
  { type: "embed", label: "Embed", icon: <Link className="h-4 w-4" /> },
  { type: "video", label: "Video", icon: <Video className="h-4 w-4" /> },
  { type: "section", label: "Section", icon: <Heading className="h-4 w-4" /> },
  { type: "spacer", label: "Space", icon: <SeparatorHorizontal className="h-4 w-4" /> },
  { type: "spotify", label: "Spotify", icon: <Music className="h-4 w-4" /> },
  { type: "stories", label: "Stories", icon: <BookOpen className="h-4 w-4" /> },
  { type: "collage", label: "Collage", icon: <LayoutGrid className="h-4 w-4" /> },
];

const AddBlockToolbar = ({ onAdd, floating }: Props) => {
  const [minimized, setMinimized] = useState(false);

  if (!floating) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/20 p-4">
        <span className="text-sm text-muted-foreground mr-2">Add block:</span>
        {BLOCK_TYPES.map(({ type, label, icon }) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            className="rounded-lg gap-1.5"
            onClick={() => onAdd(type)}
          >
            {icon}
            {label}
          </Button>
        ))}
      </div>
    );
  }

  if (minimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          size="icon"
          className="h-12 w-12 rounded-full shadow-lg"
          onClick={() => setMinimized(false)}
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-3 shadow-xl max-w-sm">
        <span className="text-xs text-muted-foreground mr-1 w-full flex items-center justify-between">
          Add block
          <button
            onClick={() => setMinimized(true)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </span>
        {BLOCK_TYPES.map(({ type, label, icon }) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            className="rounded-lg gap-1 h-8 text-xs px-2"
            onClick={() => onAdd(type)}
          >
            {icon}
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default AddBlockToolbar;
