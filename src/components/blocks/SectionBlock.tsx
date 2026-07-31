import { useState } from "react";
import { Input } from "@/components/ui/input";
import type { SectionBlockData } from "@/types/blocks";

interface Props {
  data: SectionBlockData;
  editable: boolean;
  onChange?: (data: SectionBlockData) => void;
}

const SectionBlock = ({ data, editable, onChange }: Props) => {
  const [editing, setEditing] = useState(false);

  if (!editable || !editing) {
    return (
      <div
        className={editable ? "cursor-text" : ""}
        onClick={() => editable && setEditing(true)}
      >
        <h2 className="font-serif text-2xl font-bold text-primary border-b border-border pb-3">
          {data.title || "Section Title"}
        </h2>
      </div>
    );
  }

  return (
    <Input
      autoFocus
      value={data.title}
      onChange={(e) => onChange?.({ title: e.target.value })}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
      className="rounded-xl border-primary/30 bg-card font-serif text-2xl font-bold text-primary"
      placeholder="Section title"
    />
  );
};

export default SectionBlock;
