import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Button } from "@/components/ui/button";
import { useImageUpload } from "@/hooks/useImageUpload";
import { ImagePlus } from "lucide-react";
import type { TextBlockData } from "@/types/blocks";

interface Props {
  data: TextBlockData;
  editable: boolean;
  onChange?: (data: TextBlockData) => void;
}

const TextBlock = ({ data, editable, onChange }: Props) => {
  const [editing, setEditing] = useState(false);
  const { upload, uploading } = useImageUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false, allowBase64: false }),
    ],
    content: data.html,
    editable: false,
    onUpdate: ({ editor }) => {
      onChange?.({ html: editor.getHTML() });
    },
  });

  // Sync editable state when editing toggles
  useEffect(() => {
    if (editor) {
      editor.setEditable(editable && editing);
      if (editable && editing) {
        editor.commands.focus("end");
      }
    }
  }, [editor, editable, editing]);

  const handleImageInsert = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const url = await upload(file);
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    e.target.value = "";
  };

  if (!editable) {
    return (
      <div
        className="rich-text-content text-foreground"
        dangerouslySetInnerHTML={{ __html: data.html }}
      />
    );
  }

  const btnClass = "h-7 rounded-lg px-2 text-xs";

  return (
    <div className="relative">
      {editing && editor ? (
        <div className="tiptap-editor rounded-xl border border-primary/30 bg-card">
          <div className="flex flex-wrap gap-1 border-b border-input p-2">
            <Button type="button" variant={editor.isActive("bold") ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleBold().run()}>B</Button>
            <Button type="button" variant={editor.isActive("italic") ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleItalic().run()}>I</Button>
            <Button type="button" variant={editor.isActive("heading", { level: 1 }) ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</Button>
            <Button type="button" variant={editor.isActive("heading", { level: 2 }) ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Button>
            <Button type="button" variant={editor.isActive("heading", { level: 3 }) ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Button>
            <Button type="button" variant={editor.isActive("bulletList") ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleBulletList().run()}>&#8226; List</Button>
            <Button type="button" variant={editor.isActive("orderedList") ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</Button>
            <Button type="button" variant={editor.isActive("blockquote") ? "default" : "ghost"} className={btnClass} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</Button>
            <Button
              type="button"
              variant="ghost"
              className={btnClass}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <ImagePlus className="h-3.5 w-3.5 mr-1" />
              {uploading ? "..." : "Image"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageInsert}
            />
            <div className="flex-1" />
            <Button type="button" variant="ghost" className={btnClass} onClick={() => setEditing(false)}>Done</Button>
          </div>
          <EditorContent editor={editor} />
        </div>
      ) : (
        <div
          className="cursor-text rounded-xl border border-dashed border-transparent hover:border-muted-foreground/30 p-1"
          onClick={() => setEditing(true)}
        >
          <div
            className="rich-text-content text-foreground"
            dangerouslySetInnerHTML={{ __html: data.html }}
          />
        </div>
      )}
    </div>
  );
};

export default TextBlock;
