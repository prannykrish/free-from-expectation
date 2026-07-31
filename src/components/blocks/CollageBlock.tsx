import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Trash2, Settings } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useImageUpload } from "@/hooks/useImageUpload";
import type { CollageBlockData, CollageColumns } from "@/types/blocks";

interface Props {
  data: CollageBlockData;
  editable: boolean;
  onChange?: (data: CollageBlockData) => void;
}

const COLUMN_OPTIONS: { value: CollageColumns; label: string }[] = [
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
];

const CollageBlock = ({ data, editable, onChange }: Props) => {
  const { upload, uploading } = useImageUpload();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const url = await upload(file);
      if (url) {
        onChange?.({ ...data, photos: [...data.photos, { url }] });
      }
    }
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    onChange?.({ ...data, photos: data.photos.filter((_, i) => i !== index) });
  };

  const gridClass =
    data.columns === 2
      ? "grid-cols-2"
      : data.columns === 4
      ? "grid-cols-2 sm:grid-cols-4"
      : "grid-cols-2 sm:grid-cols-3";

  if (data.photos.length === 0 && !editable) return null;

  return (
    <div className="relative">
      {data.photos.length > 0 ? (
        <div className={`grid ${gridClass} gap-2`}>
          {data.photos.map((photo, i) => (
            <div key={i} className="relative group/photo">
              <img
                src={photo.url}
                alt={photo.caption || ""}
                className="w-full rounded-lg object-contain"
              />
              {editable && (
                <button
                  className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover/photo:opacity-100 transition-opacity hover:bg-red-500/80"
                  onClick={() => removePhoto(i)}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 py-12">
          <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Add images to collage</span>
        </div>
      )}

      {editable && (
        <div className="mt-3 flex items-center gap-2">
          <label className="cursor-pointer">
            <Button variant="outline" size="sm" className="rounded-lg gap-1.5 pointer-events-none" asChild>
              <span>
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Add photos"}
              </span>
            </Button>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>

          <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg">
                <Settings className="h-3.5 w-3.5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 space-y-2" align="start">
              <p className="text-xs text-muted-foreground font-medium">Columns</p>
              <div className="flex gap-1">
                {COLUMN_OPTIONS.map(({ value, label }) => (
                  <Button
                    key={value}
                    variant={data.columns === value ? "default" : "outline"}
                    size="sm"
                    className="flex-1 rounded-lg"
                    onClick={() => onChange?.({ ...data, columns: value })}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
};

export default CollageBlock;
