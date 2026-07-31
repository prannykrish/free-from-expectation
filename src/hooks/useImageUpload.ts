import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const upload = async (file: File): Promise<string | null> => {
    setUploading(true);
    const path = `projects/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", variant: "destructive" });
      setUploading(false);
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(path);
    setUploading(false);
    return publicUrl;
  };

  return { upload, uploading };
}
