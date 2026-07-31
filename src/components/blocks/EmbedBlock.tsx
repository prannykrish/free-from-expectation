import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useImageUpload } from "@/hooks/useImageUpload";
import { ExternalLink, Settings, Link } from "lucide-react";
import type { EmbedBlockData } from "@/types/blocks";

interface Props {
  data: EmbedBlockData;
  editable: boolean;
  onChange?: (data: EmbedBlockData) => void;
}

const EmbedBlock = ({ data, editable, onChange }: Props) => {
  const { upload, uploading } = useImageUpload();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) onChange?.({ ...data, image_url: url });
  };

  if (!data.url && !data.image_url) {
    if (!editable) return null;
    return (
      <div
        className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors"
        onClick={() => setSettingsOpen(true)}
      >
        <Link className="h-8 w-8 text-muted-foreground mb-2" />
        <span className="text-sm text-muted-foreground">Add article embed</span>
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild><span /></PopoverTrigger>
          <PopoverContent className="w-72 space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Article URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://..."
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Title</Label>
              <Input
                value={data.title || ""}
                onChange={(e) => onChange?.({ ...data, title: e.target.value })}
                placeholder="Article title"
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Preview image</Label>
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} className="text-xs" />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  return (
    <div className="relative">
      <a
        href={data.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex overflow-hidden rounded-xl border border-border bg-card transition-transform duration-300 hover:scale-[0.98]"
      >
        {data.image_url && (
          <img
            src={data.image_url}
            alt={data.title || "Article preview"}
            className="h-32 w-32 flex-shrink-0 object-cover"
          />
        )}
        <div className="flex flex-1 items-center justify-between gap-2 p-4">
          <span className="text-sm font-medium text-foreground line-clamp-2">
            {data.title || data.url}
          </span>
          <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
        </div>
      </a>

      {editable && (
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 space-y-3" align="end">
            <div className="space-y-1">
              <Label className="text-xs">Article URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://..."
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Title</Label>
              <Input
                value={data.title || ""}
                onChange={(e) => onChange?.({ ...data, title: e.target.value })}
                placeholder="Article title"
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Replace preview image</Label>
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} className="text-xs" />
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

export default EmbedBlock;
