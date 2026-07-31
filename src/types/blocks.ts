export type BlockWidth = "full" | "two-thirds" | "half" | "third";
export type BlockAlignment = "left" | "center" | "right";
export type ImageFit = "natural" | "cover" | "contain";
export type ImageHeight = "auto" | "sm" | "md" | "lg";
export type ImagePosition = "top" | "center" | "bottom";

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextBlockData {
  html: string;
}

export interface ImageBlockData {
  url: string;
  alt?: string;
  caption?: string;
  alignment?: BlockAlignment;
  fit?: ImageFit;
  height?: ImageHeight;
  position?: ImagePosition;
  crop?: CropArea;
}

export interface CarouselPhoto {
  url: string;
  caption?: string;
  crop?: CropArea;
}

export interface CarouselBlockData {
  photos: CarouselPhoto[];
  aspectRatio?: number;
}

export interface EmbedBlockData {
  url: string;
  image_url: string;
  title?: string;
}

export interface VideoBlockData {
  url: string;
}

export interface SectionBlockData {
  title: string;
}

export type SpacerSize = "sm" | "md" | "lg" | "xl";

export interface SpacerBlockData {
  size: SpacerSize;
}

export interface SpotifyBlockData {
  url: string;
}

export type CollageColumns = 2 | 3 | 4;

export interface CollageBlockData {
  photos: { url: string; caption?: string }[];
  columns: CollageColumns;
}

export interface StoriesTab {
  id: string;
  label: string;
  blocks: ContentBlock[];
}

export interface StoriesBlockData {
  title: string;
  tabs: StoriesTab[];
}

export type ContentBlock =
  | { id: string; type: "text"; data: TextBlockData; width: BlockWidth }
  | { id: string; type: "image"; data: ImageBlockData; width: BlockWidth }
  | { id: string; type: "carousel"; data: CarouselBlockData; width: BlockWidth }
  | { id: string; type: "embed"; data: EmbedBlockData; width: BlockWidth }
  | { id: string; type: "video"; data: VideoBlockData; width: BlockWidth }
  | { id: string; type: "section"; data: SectionBlockData; width: BlockWidth }
  | { id: string; type: "spacer"; data: SpacerBlockData; width: BlockWidth }
  | { id: string; type: "spotify"; data: SpotifyBlockData; width: BlockWidth }
  | { id: string; type: "stories"; data: StoriesBlockData; width: BlockWidth }
  | { id: string; type: "collage"; data: CollageBlockData; width: BlockWidth };

export function generateBlockId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export function createBlock(type: ContentBlock["type"]): ContentBlock {
  const id = generateBlockId();
  switch (type) {
    case "text":
      return { id, type, data: { html: "<p></p>" }, width: "full" };
    case "image":
      return { id, type, data: { url: "", alt: "", caption: "", alignment: "center" }, width: "half" };
    case "carousel":
      return { id, type, data: { photos: [] }, width: "full" };
    case "embed":
      return { id, type, data: { url: "", image_url: "", title: "" }, width: "half" };
    case "video":
      return { id, type, data: { url: "" }, width: "full" };
    case "section":
      return { id, type, data: { title: "Section Title" }, width: "full" };
    case "spacer":
      return { id, type, data: { size: "md" }, width: "full" };
    case "spotify":
      return { id, type, data: { url: "" }, width: "full" };
    case "stories":
      return { id, type, data: { title: "Stories", tabs: [] }, width: "full" };
    case "collage":
      return { id, type, data: { photos: [], columns: 3 }, width: "full" };
  }
}

export function parseBlocks(metadata: unknown): ContentBlock[] {
  if (!metadata || typeof metadata !== "object") return [];
  const obj = metadata as Record<string, unknown>;
  if (!Array.isArray(obj.blocks)) return [];
  return obj.blocks as ContentBlock[];
}

export const WIDTH_CLASSES: Record<BlockWidth, string> = {
  full: "col-span-12",
  "two-thirds": "col-span-12 md:col-span-8",
  half: "col-span-12 md:col-span-6",
  third: "col-span-12 md:col-span-4",
};

export const WIDTH_OPTIONS: { value: BlockWidth; label: string }[] = [
  { value: "full", label: "Full width" },
  { value: "two-thirds", label: "2/3 width" },
  { value: "half", label: "1/2 width" },
  { value: "third", label: "1/3 width" },
];

export const ALIGNMENT_CLASSES: Record<BlockAlignment, string> = {
  left: "mr-auto",
  center: "mx-auto",
  right: "ml-auto",
};
