import { useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Trash2, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ContentBlock, BlockWidth } from "@/types/blocks";
import { WIDTH_CLASSES, WIDTH_OPTIONS, createBlock } from "@/types/blocks";
import BlockRenderer from "./BlockRenderer";
import AddBlockToolbar from "./AddBlockToolbar";

interface Props {
  blocks: ContentBlock[];
  editable: boolean;
  onChange?: (blocks: ContentBlock[]) => void;
}

interface SortableBlockProps {
  block: ContentBlock;
  index: number;
  editable: boolean;
  onUpdate: (index: number, data: ContentBlock["data"]) => void;
  onWidthChange: (index: number, width: BlockWidth) => void;
  onDelete: (index: number) => void;
}

const SortableBlock = ({ block, index, editable, onUpdate, onWidthChange, onDelete }: SortableBlockProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${WIDTH_CLASSES[block.width]} relative group/block`}
    >
      {editable && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 opacity-0 group-hover/block:opacity-100 transition-opacity bg-card border border-border rounded-lg px-1 py-0.5 shadow-md">
          {/* Drag handle */}
          <button
            className="flex h-6 w-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:text-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>

          {/* Width buttons */}
          <div className="flex border-l border-border ml-0.5 pl-0.5">
            {WIDTH_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                className={`h-6 rounded px-1.5 text-[10px] font-medium transition-colors ${
                  block.width === value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => onWidthChange(index, value)}
                title={label}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Delete */}
          <button
            className="flex h-6 w-6 items-center justify-center rounded border-l border-border ml-0.5 text-destructive hover:bg-destructive/10"
            onClick={() => onDelete(index)}
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className={editable ? "rounded-xl border border-transparent group-hover/block:border-muted-foreground/20 p-1 pt-2 transition-colors" : ""}>
        <BlockRenderer
          block={block}
          editable={editable}
          onChange={(data) => onUpdate(index, data)}
        />
      </div>
    </div>
  );
};

const BlockCanvas = ({ blocks, editable, onChange }: Props) => {
  const gridRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const updateBlock = (index: number, data: ContentBlock["data"]) => {
    if (!onChange) return;
    const updated = [...blocks];
    updated[index] = { ...updated[index], data } as ContentBlock;
    onChange(updated);
  };

  const changeWidth = (index: number, width: BlockWidth) => {
    if (!onChange) return;
    const updated = [...blocks];
    updated[index] = { ...updated[index], width };
    onChange(updated);
  };

  const deleteBlock = (index: number) => {
    if (!onChange) return;
    onChange(blocks.filter((_, i) => i !== index));
  };

  const getInsertIndex = useCallback(() => {
    if (!gridRef.current || blocks.length === 0) return blocks.length;
    const children = gridRef.current.children;
    const viewportCenter = window.innerHeight / 2;
    let closestIndex = blocks.length - 1;
    let closestDist = Infinity;

    for (let i = 0; i < children.length; i++) {
      const rect = children[i].getBoundingClientRect();
      const blockCenter = rect.top + rect.height / 2;
      const dist = Math.abs(blockCenter - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIndex = i;
      }
    }

    // Insert after the closest block
    return closestIndex + 1;
  }, [blocks.length]);

  const addBlock = (type: ContentBlock["type"]) => {
    if (!onChange) return;
    const insertAt = getInsertIndex();
    const newBlock = createBlock(type);
    const updated = [...blocks];
    updated.splice(insertAt, 0, newBlock);
    onChange(updated);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!onChange) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    onChange(arrayMove(blocks, oldIndex, newIndex));
  };

  if (!editable) {
    return (
      <div className="grid grid-cols-12 gap-4">
        {blocks.map((block, i) => (
          <motion.div
            key={block.id}
            className={WIDTH_CLASSES[block.width]}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "50px" }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.15), ease: "easeOut" }}
          >
            <BlockRenderer block={block} editable={false} />
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div ref={gridRef} className="grid grid-cols-12 gap-4">
            {blocks.map((block, i) => (
              <SortableBlock
                key={block.id}
                block={block}
                index={i}
                editable={true}
                onUpdate={updateBlock}
                onWidthChange={changeWidth}
                onDelete={deleteBlock}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <AddBlockToolbar onAdd={addBlock} floating />
    </div>
  );
};

export default BlockCanvas;
