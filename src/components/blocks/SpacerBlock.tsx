import { Button } from "@/components/ui/button";
import type { SpacerBlockData, SpacerSize } from "@/types/blocks";

interface Props {
  data: SpacerBlockData;
  editable: boolean;
  onChange?: (data: SpacerBlockData) => void;
}

const SIZE_OPTIONS: { value: SpacerSize; label: string; height: string }[] = [
  { value: "sm", label: "S", height: "h-4" },
  { value: "md", label: "M", height: "h-10" },
  { value: "lg", label: "L", height: "h-20" },
  { value: "xl", label: "XL", height: "h-36" },
];

const SpacerBlock = ({ data, editable, onChange }: Props) => {
  const current = SIZE_OPTIONS.find((o) => o.value === data.size) || SIZE_OPTIONS[1];

  if (!editable) {
    return <div className={current.height} />;
  }

  return (
    <div className={`${current.height} flex items-center justify-center border border-dashed border-muted-foreground/20 rounded-xl`}>
      <div className="flex items-center gap-1">
        {SIZE_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            variant={data.size === opt.value ? "default" : "outline"}
            size="sm"
            className="h-6 w-8 text-[10px] px-0"
            onClick={() => onChange?.({ size: opt.value })}
          >
            {opt.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default SpacerBlock;
