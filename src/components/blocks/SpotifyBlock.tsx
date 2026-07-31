import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Settings, Music } from "lucide-react";
import type { SpotifyBlockData } from "@/types/blocks";

interface Props {
  data: SpotifyBlockData;
  editable: boolean;
  onChange?: (data: SpotifyBlockData) => void;
}

function getSpotifyEmbed(url: string) {
  const match = url.match(/open\.spotify\.com\/(?:embed\/)?(playlist|track|album|episode|show)\/([a-zA-Z0-9]+)/);
  if (!match) return null;
  const [, type, id] = match;
  const height = type === "track" ? 152 : 352;
  return { embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`, height };
}

const SpotifyBlock = ({ data, editable, onChange }: Props) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!data.url) {
    if (!editable) return null;
    return (
      <div className="relative">
        <div
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors py-16"
          onClick={() => setSettingsOpen(true)}
        >
          <Music className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Add Spotify URL</span>
        </div>
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild><span /></PopoverTrigger>
          <PopoverContent className="w-72 space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Spotify URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://open.spotify.com/playlist/..."
                className="text-xs"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  const embed = getSpotifyEmbed(data.url);

  if (!embed) {
    return (
      <div className="relative rounded-xl border border-destructive/50 p-4 text-sm text-destructive">
        Invalid Spotify URL
        {editable && (
          <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
            <PopoverTrigger asChild>
              <Button variant="secondary" size="icon" className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100">
                <Settings className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 space-y-3" align="end">
              <div className="space-y-1">
                <Label className="text-xs">Spotify URL</Label>
                <Input
                  value={data.url}
                  onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                  placeholder="https://open.spotify.com/playlist/..."
                  className="text-xs"
                />
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <iframe
        src={embed.embedUrl}
        width="100%"
        height={embed.height}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        style={{ borderRadius: "12px" }}
      />
      {editable && (
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild>
            <Button variant="secondary" size="icon" className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100">
              <Settings className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 space-y-3" align="end">
            <div className="space-y-1">
              <Label className="text-xs">Spotify URL</Label>
              <Input
                value={data.url}
                onChange={(e) => onChange?.({ ...data, url: e.target.value })}
                placeholder="https://open.spotify.com/playlist/..."
                className="text-xs"
              />
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

export default SpotifyBlock;
