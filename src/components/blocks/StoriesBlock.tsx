import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, Trash2, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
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
import type { StoriesBlockData, StoriesTab, ContentBlock, BlockWidth } from "@/types/blocks";
import { generateBlockId, createBlock, WIDTH_CLASSES, WIDTH_OPTIONS } from "@/types/blocks";
import BlockRenderer from "./BlockRenderer";
import AddBlockToolbar from "./AddBlockToolbar";

interface Props {
  data: StoriesBlockData;
  editable: boolean;
  onChange?: (data: StoriesBlockData) => void;
}

interface SortableNestedBlockProps {
  block: ContentBlock;
  index: number;
  onUpdate: (index: number, data: ContentBlock["data"]) => void;
  onWidthChange: (index: number, width: BlockWidth) => void;
  onDelete: (index: number) => void;
}

const SortableNestedBlock = ({ block, index, onUpdate, onWidthChange, onDelete }: SortableNestedBlockProps) => {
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
    <div ref={setNodeRef} style={style} className={`${WIDTH_CLASSES[block.width]} relative group/nested`}>
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 opacity-0 group-hover/nested:opacity-100 transition-opacity bg-card border border-border rounded-lg px-1 py-0.5 shadow-md">
        <button
          className="flex h-6 w-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:text-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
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
        <button
          className="flex h-6 w-6 items-center justify-center rounded border-l border-border ml-0.5 text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(index)}
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
      <div className="rounded-xl border border-transparent group-hover/nested:border-muted-foreground/20 p-1 pt-2 transition-colors">
        <BlockRenderer
          block={block}
          editable={true}
          onChange={(blockData) => onUpdate(index, blockData)}
        />
      </div>
    </div>
  );
};

const StoriesBlock = ({ data, editable, onChange }: Props) => {
  const [activeTab, setActiveTab] = useState<string | null>(
    data.tabs.length > 0 ? data.tabs[0].id : null
  );
  const [editingTitle, setEditingTitle] = useState(false);
  const [newTabName, setNewTabName] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const currentTab = data.tabs.find((t) => t.id === activeTab) || null;

  const updateTabs = (tabs: StoriesTab[]) => {
    onChange?.({ ...data, tabs });
  };

  const addTab = () => {
    const name = newTabName.trim();
    if (!name) return;
    const tab: StoriesTab = { id: generateBlockId(), label: name, blocks: [] };
    const newTabs = [...data.tabs, tab];
    updateTabs(newTabs);
    setActiveTab(tab.id);
    setNewTabName("");
  };

  const removeTab = (tabId: string) => {
    const newTabs = data.tabs.filter((t) => t.id !== tabId);
    updateTabs(newTabs);
    if (activeTab === tabId) {
      setActiveTab(newTabs.length > 0 ? newTabs[0].id : null);
    }
  };

  const addBlockToTab = (type: ContentBlock["type"]) => {
    if (!currentTab) return;
    const newBlock = createBlock(type);
    const newTabs = data.tabs.map((t) =>
      t.id === currentTab.id ? { ...t, blocks: [...t.blocks, newBlock] } : t
    );
    updateTabs(newTabs);
  };

  const updateBlockInTab = (blockIndex: number, blockData: ContentBlock["data"]) => {
    if (!currentTab) return;
    const newBlocks = [...currentTab.blocks];
    newBlocks[blockIndex] = { ...newBlocks[blockIndex], data: blockData } as ContentBlock;
    const newTabs = data.tabs.map((t) =>
      t.id === currentTab.id ? { ...t, blocks: newBlocks } : t
    );
    updateTabs(newTabs);
  };

  const changeWidthInTab = (blockIndex: number, width: BlockWidth) => {
    if (!currentTab) return;
    const newBlocks = [...currentTab.blocks];
    newBlocks[blockIndex] = { ...newBlocks[blockIndex], width };
    const newTabs = data.tabs.map((t) =>
      t.id === currentTab.id ? { ...t, blocks: newBlocks } : t
    );
    updateTabs(newTabs);
  };

  const deleteBlockInTab = (blockIndex: number) => {
    if (!currentTab) return;
    const newBlocks = currentTab.blocks.filter((_, i) => i !== blockIndex);
    const newTabs = data.tabs.map((t) =>
      t.id === currentTab.id ? { ...t, blocks: newBlocks } : t
    );
    updateTabs(newTabs);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!currentTab) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = currentTab.blocks.findIndex((b) => b.id === active.id);
    const newIndex = currentTab.blocks.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(currentTab.blocks, oldIndex, newIndex);

    const newTabs = data.tabs.map((t) =>
      t.id === currentTab.id ? { ...t, blocks: reordered } : t
    );
    updateTabs(newTabs);
  };

  // --- Public view ---
  if (!editable) {
    return (
      <div>
        <h2 className="font-serif text-2xl font-bold text-primary border-b border-border pb-3 mb-4">
          {data.title}
        </h2>
        {data.tabs.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {data.tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                className="rounded-full"
                size="sm"
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        )}
        {currentTab && (
          <div className="grid grid-cols-12 gap-4">
            {currentTab.blocks.map((block) => (
              <div key={block.id} className={WIDTH_CLASSES[block.width]}>
                <BlockRenderer block={block} editable={false} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- Editor view ---
  return (
    <div className="rounded-xl border border-border bg-card/30 p-4 space-y-4">
      {/* Title */}
      {editingTitle ? (
        <Input
          autoFocus
          value={data.title}
          onChange={(e) => onChange?.({ ...data, title: e.target.value })}
          onBlur={() => setEditingTitle(false)}
          onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)}
          className="rounded-xl border-primary/30 bg-card font-serif text-2xl font-bold text-primary"
          placeholder="Section title"
        />
      ) : (
        <h2
          className="font-serif text-2xl font-bold text-primary border-b border-border pb-3 cursor-text"
          onClick={() => setEditingTitle(true)}
        >
          {data.title || "Stories Title"}
        </h2>
      )}

      {/* Tabs management */}
      <div className="flex flex-wrap items-center gap-2">
        {data.tabs.map((tab) => (
          <div key={tab.id} className="flex items-center gap-1">
            <Button
              variant={activeTab === tab.id ? "default" : "outline"}
              className="rounded-full"
              size="sm"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </Button>
            <button
              className="text-muted-foreground hover:text-destructive transition-colors"
              onClick={() => removeTab(tab.id)}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <div className="flex items-center gap-1">
          <Input
            value={newTabName}
            onChange={(e) => setNewTabName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTab()}
            placeholder="New tab..."
            className="w-28 h-7 text-xs rounded-full"
          />
          <Button variant="outline" size="icon" className="h-7 w-7 rounded-full" onClick={addTab}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Active tab content with drag-and-drop */}
      {currentTab && (
        <div className="pl-4 border-l-2 border-primary/20">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={currentTab.blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid grid-cols-12 gap-4">
                {currentTab.blocks.map((block, i) => (
                  <SortableNestedBlock
                    key={block.id}
                    block={block}
                    index={i}
                    onUpdate={updateBlockInTab}
                    onWidthChange={changeWidthInTab}
                    onDelete={deleteBlockInTab}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <div className="mt-3">
            <AddBlockToolbar onAdd={addBlockToTab} />
          </div>
        </div>
      )}

      {!currentTab && data.tabs.length === 0 && (
        <p className="text-sm text-muted-foreground italic">Add tabs above to start organizing content.</p>
      )}
    </div>
  );
};

export default StoriesBlock;
