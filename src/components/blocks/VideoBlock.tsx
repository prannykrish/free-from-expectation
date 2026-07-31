import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Settings, Video } from "lucide-react";
import type { VideoBlockData } from "@/types/blocks";

interface Props {
  data: VideoBlockData;
  editable: boolean;
  onChange?: (data: VideoBlockData) => void;
}

const VideoBlock = ({ data, editable, onChange }: Props) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!data.url) {
    if (!editable) return null;
    return (
      <div className="relative">
        <div
          className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors"
          onClick={() => setSettingsOpen(true)}
        >
          <Video className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Add video URL</span>
        </div>
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild><span /></PopoverTrigger>
          <PopoverContent className="w-72 space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Video URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://..."
                className="text-xs"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  // Detect YouTube/Vimeo/Loom for iframe embed
  const youtubeMatch = data.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  const vimeoMatch = data.url.match(/vimeo\.com\/(\d+)/);
  const loomMatch = data.url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);

  return (
    <div className="relative">
      {youtubeMatch ? (
        <iframe
          src={`https://www.youtube.com/embed/${youtubeMatch[1]}`}
          className="aspect-video w-full rounded-xl"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : vimeoMatch ? (
        <iframe
          src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
          className="aspect-video w-full rounded-xl"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : loomMatch ? (
        <iframe
          src={`https://www.loom.com/embed/${loomMatch[1]}`}
          className="aspect-video w-full rounded-xl"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video
          src={data.url}
          controls
          className="aspect-video w-full rounded-xl object-cover"
        />
      )}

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
              <Label className="text-xs">Video URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://..."
                className="text-xs"
              />
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

export default VideoBlock;
