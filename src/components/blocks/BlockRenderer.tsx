import type { ContentBlock } from "@/types/blocks";
import TextBlock from "./TextBlock";
import ImageBlock from "./ImageBlock";
import CarouselBlock from "./CarouselBlock";
import EmbedBlock from "./EmbedBlock";
import VideoBlock from "./VideoBlock";
import SectionBlock from "./SectionBlock";
import SpacerBlock from "./SpacerBlock";
import SpotifyBlock from "./SpotifyBlock";
import StoriesBlock from "./StoriesBlock";
import CollageBlock from "./CollageBlock";

interface Props {
  block: ContentBlock;
  editable: boolean;
  onChange?: (data: ContentBlock["data"]) => void;
}

const BlockRenderer = ({ block, editable, onChange }: Props) => {
  switch (block.type) {
    case "text":
      return <TextBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "image":
      return <ImageBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "carousel":
      return <CarouselBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "embed":
      return <EmbedBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "video":
      return <VideoBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "section":
      return <SectionBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "spacer":
      return <SpacerBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "spotify":
      return <SpotifyBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "stories":
      return <StoriesBlock data={block.data} editable={editable} onChange={onChange as any} />;
    case "collage":
      return <CollageBlock data={block.data} editable={editable} onChange={onChange as any} />;
    default:
      return null;
  }
};

export default BlockRenderer;
