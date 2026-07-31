import { useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Settings, Plus, Trash2, Crop } from "lucide-react";
import type { CarouselBlockData, CarouselPhoto, CropArea } from "@/types/blocks";
import CropDialog from "./CropDialog";

interface Props {
  data: CarouselBlockData;
  editable: boolean;
  onChange?: (data: CarouselBlockData) => void;
}

const hasCrop = (crop?: CropArea) => crop && crop.width > 0 && crop.height > 0;

const ASPECT_OPTIONS = [
  { value: 0, label: "Free" },
  { value: 16 / 9, label: "16:9" },
  { value: 4 / 3, label: "4:3" },
  { value: 1, label: "1:1" },
  { value: 3 / 4, label: "3:4" },
];

const CroppedImage = ({ photo, className }: { photo: CarouselPhoto; className?: string }) => {
  if (hasCrop(photo.crop) && photo.crop) {
    return (
      <div className={`overflow-hidden ${className || ""}`}>
        <div
          style={{
            position: "relative",
            width: "100%",
            paddingBottom: `${(photo.crop.height / photo.crop.width) * 100}%`,
            overflow: "hidden",
          }}
        >
          <img
            src={photo.url}
            alt={photo.caption || ""}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${(1 / (photo.crop.width / 100)) * 100}%`,
              height: `${(1 / (photo.crop.height / 100)) * 100}%`,
              maxWidth: "none",
              transform: `translate(-${(photo.crop.x / photo.crop.width) * 100}%, -${(photo.crop.y / photo.crop.height) * 100}%)`,
            }}
          />
        </div>
      </div>
    );
  }
  return (
    <img
      src={photo.url}
      alt={photo.caption || ""}
      className={`w-full ${className || ""}`}
    />
  );
};

const CarouselBlock = ({ data, editable, onChange }: Props) => {
  const { upload, uploading } = useImageUpload();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cropIndex, setCropIndex] = useState<number | null>(null);

  const photos = data.photos || [];
  const aspectRatio = data.aspectRatio || 0;

  const addPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (url) {
      onChange?.({ ...data, photos: [...photos, { url, caption: "" }] });
    }
  };

  const removePhoto = (index: number) => {
    onChange?.({ ...data, photos: photos.filter((_, i) => i !== index) });
  };

  const updateCaption = (index: number, caption: string) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], caption };
    onChange?.({ ...data, photos: updated });
  };

  const updateCrop = (index: number, crop: CropArea) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], crop };
    onChange?.({ ...data, photos: updated });
  };

  if (photos.length === 0) {
    if (!editable) return null;
    return (
      <label className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors">
        <Plus className="h-8 w-8 text-muted-foreground mb-2" />
        <span className="text-sm text-muted-foreground">Add photos to carousel</span>
        <input type="file" accept="image/*" className="hidden" onChange={addPhoto} disabled={uploading} />
      </label>
    );
  }

  return (
    <div className="relative">
      <Carousel className="mx-auto w-full">
        <CarouselContent>
          {photos.map((photo, i) => (
            <CarouselItem key={i}>
              <figure>
                <CroppedImage photo={photo} className="rounded-xl" />
                {photo.caption && (
                  <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 z-10" />
        <CarouselNext className="right-2 z-10" />
      </Carousel>

      {editable && (
        <>
          <Button
            variant="secondary"
            size="icon"
            className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100 z-10"
            onClick={() => setDialogOpen(true)}
          >
            <Settings className="h-4 w-4" />
          </Button>

          {cropIndex !== null && photos[cropIndex] && (
            <CropDialog
              open={true}
              onOpenChange={(open) => { if (!open) setCropIndex(null); }}
              imageUrl={photos[cropIndex].url}
              initialCrop={photos[cropIndex].crop}
              aspect={aspectRatio || undefined}
              onCropComplete={(crop) => {
                updateCrop(cropIndex, crop);
                setCropIndex(null);
              }}
            />
          )}

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-serif">Manage Photos</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <Label className="text-xs">Shared aspect ratio</Label>
                  <div className="flex gap-1">
                    {ASPECT_OPTIONS.map((opt) => (
                      <Button
                        key={opt.label}
                        type="button"
                        variant={aspectRatio === opt.value ? "default" : "outline"}
                        size="sm"
                        className="h-7 text-[10px] px-2 flex-1"
                        onClick={() => onChange?.({ ...data, aspectRatio: opt.value })}
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {photos.map((photo, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-border p-3">
                    <img src={photo.url} alt="" className="h-16 w-16 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 space-y-1">
                      <Input
                        placeholder="Caption (optional)"
                        value={photo.caption || ""}
                        onChange={(e) => updateCaption(i, e.target.value)}
                        className="text-xs"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[10px] gap-1"
                        onClick={() => { setDialogOpen(false); setCropIndex(i); }}
                      >
                        <Crop className="h-3 w-3" />
                        {hasCrop(photo.crop) ? "Edit crop" : "Crop"}
                      </Button>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removePhoto(i)} className="flex-shrink-0">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/30 p-4 hover:border-primary/50 transition-colors">
                  <Plus className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Add photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={addPhoto} disabled={uploading} />
                </label>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
};

export default CarouselBlock;
