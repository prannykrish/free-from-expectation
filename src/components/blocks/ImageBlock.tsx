import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useImageUpload } from "@/hooks/useImageUpload";
import { ImagePlus, Settings, AlignLeft, AlignCenter, AlignRight, Crop } from "lucide-react";
import type { ImageBlockData, BlockAlignment, ImageFit, ImageHeight, ImagePosition, CropArea } from "@/types/blocks";
import { ALIGNMENT_CLASSES } from "@/types/blocks";
import CropDialog from "./CropDialog";

interface Props {
  data: ImageBlockData;
  editable: boolean;
  onChange?: (data: ImageBlockData) => void;
}

const FIT_OPTIONS: { value: ImageFit; label: string }[] = [
  { value: "natural", label: "Natural" },
  { value: "cover", label: "Crop" },
  { value: "contain", label: "Fit" },
];

const HEIGHT_OPTIONS: { value: ImageHeight; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "sm", label: "S" },
  { value: "md", label: "M" },
  { value: "lg", label: "L" },
];

const POSITION_OPTIONS: { value: ImagePosition; label: string }[] = [
  { value: "top", label: "Top" },
  { value: "center", label: "Center" },
  { value: "bottom", label: "Bottom" },
];

const HEIGHT_CLASSES: Record<ImageHeight, string> = {
  auto: "",
  sm: "h-40",
  md: "h-64",
  lg: "h-96",
};

const POSITION_CLASSES: Record<ImagePosition, string> = {
  top: "object-top",
  center: "object-center",
  bottom: "object-bottom",
};

const hasCrop = (crop?: CropArea) => crop && crop.width > 0 && crop.height > 0;

const ImageBlock = ({ data, editable, onChange }: Props) => {
  const { upload, uploading } = useImageUpload();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const alignment = data.alignment || "center";
  const fit = data.fit || "natural";
  const height = data.height || "auto";
  const position = data.position || "center";

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) onChange?.({ ...data, url });
  };

  if (!data.url) {
    if (!editable) return null;
    return (
      <label className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors">
        <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" />
        <span className="text-sm text-muted-foreground">Upload image</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
      </label>
    );
  }

  const cropActive = hasCrop(data.crop);

  // When crop is active, render using clip-path / overflow hidden with object-position
  const renderImage = () => {
    if (cropActive && data.crop) {
      // Use a container that clips to show only the cropped region
      return (
        <div className="w-full rounded-xl overflow-hidden">
          <div
            style={{
              position: "relative",
              width: "100%",
              paddingBottom: `${(data.crop.height / data.crop.width) * 100}%`,
              overflow: "hidden",
            }}
          >
            <img
              src={data.url}
              alt={data.alt || ""}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: `${(1 / (data.crop.width / 100)) * 100}%`,
                height: `${(1 / (data.crop.height / 100)) * 100}%`,
                maxWidth: "none",
                transform: `translate(-${(data.crop.x / data.crop.width) * 100}%, -${(data.crop.y / data.crop.height) * 100}%)`,
              }}
            />
          </div>
        </div>
      );
    }

    const heightClass = height !== "auto" ? HEIGHT_CLASSES[height] : "";
    const positionClass = POSITION_CLASSES[position];

    let imgClass: string;
    if (fit === "natural" && height === "auto") {
      imgClass = "w-full rounded-xl";
    } else if (fit === "natural" && height !== "auto") {
      imgClass = `w-full rounded-xl ${heightClass} object-cover ${positionClass}`;
    } else if (fit === "cover") {
      imgClass = `w-full rounded-xl ${heightClass || "aspect-video"} object-cover ${positionClass}`;
    } else {
      imgClass = `w-full rounded-xl ${heightClass || "aspect-video"} object-contain`;
    }

    return <img src={data.url} alt={data.alt || ""} className={imgClass} />;
  };

  return (
    <figure className={`relative ${ALIGNMENT_CLASSES[alignment]} block`}>
      {renderImage()}
      {data.caption && (
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">
          {data.caption}
        </figcaption>
      )}
      {editable && (
        <>
        <CropDialog
          open={cropOpen}
          onOpenChange={setCropOpen}
          imageUrl={data.url}
          initialCrop={data.crop}
          onCropComplete={(crop) => onChange?.({ ...data, crop })}
        />
        <div className="absolute right-2 top-2 flex gap-1">
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 rounded-full opacity-80 hover:opacity-100"
            onClick={() => setCropOpen(true)}
            title="Crop image"
          >
            <Crop className="h-4 w-4" />
          </Button>
        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full opacity-80 hover:opacity-100"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 space-y-3" align="end">
            <div className="space-y-1">
              <Label className="text-xs">Replace image</Label>
              <Input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Display</Label>
              <div className="flex gap-1">
                {FIT_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    variant={fit === opt.value ? "default" : "outline"}
                    size="sm"
                    className="h-7 text-[10px] px-2 flex-1"
                    onClick={() => onChange?.({ ...data, fit: opt.value })}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Height</Label>
              <div className="flex gap-1">
                {HEIGHT_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    variant={height === opt.value ? "default" : "outline"}
                    size="sm"
                    className="h-7 text-[10px] px-2 flex-1"
                    onClick={() => onChange?.({ ...data, height: opt.value })}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
            {(fit === "cover" || height !== "auto") && (
              <div className="space-y-1">
                <Label className="text-xs">Crop position</Label>
                <div className="flex gap-1">
                  {POSITION_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      type="button"
                      variant={position === opt.value ? "default" : "outline"}
                      size="sm"
                      className="h-7 text-[10px] px-2 flex-1"
                      onClick={() => onChange?.({ ...data, position: opt.value })}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-1">
              <Label className="text-xs">Alignment</Label>
              <div className="flex gap-1">
                {(["left", "center", "right"] as BlockAlignment[]).map((a) => (
                  <Button
                    key={a}
                    type="button"
                    variant={alignment === a ? "default" : "outline"}
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => onChange?.({ ...data, alignment: a })}
                  >
                    {a === "left" && <AlignLeft className="h-3 w-3" />}
                    {a === "center" && <AlignCenter className="h-3 w-3" />}
                    {a === "right" && <AlignRight className="h-3 w-3" />}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Alt text</Label>
              <Input
                value={data.alt || ""}
                onChange={(e) => onChange?.({ ...data, alt: e.target.value })}
                placeholder="Describe the image"
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Caption</Label>
              <Input
                value={data.caption || ""}
                onChange={(e) => onChange?.({ ...data, caption: e.target.value })}
                placeholder="Optional caption"
                className="text-xs"
              />
            </div>
          </PopoverContent>
        </Popover>
        </div>
        </>
      )}
    </figure>
  );
};

export default ImageBlock;
