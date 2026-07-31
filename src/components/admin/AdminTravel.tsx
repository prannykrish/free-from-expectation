import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useImageUpload } from "@/hooks/useImageUpload";
import type { Tables } from "@/integrations/supabase/types";
import countryRef from "@/data/countries.json";

type Place = Tables<"places">;
type CountryRef = { code: string; iso3: string | null; name: string };

type StateDraft = { name: string; year: string; story: string; photos: string[] };
type Draft = { year: string; story: string; photos: string[]; states: StateDraft[] };

const ALL_COUNTRIES = (countryRef as CountryRef[]).filter((c) => c.iso3);

const toText = (arr?: string[]) => (arr ?? []).join("\n\n");
const toArr = (text: string) =>
  text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);

/** Small reusable photo strip with upload + remove. */
const Photos = ({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (next: string[]) => void;
}) => {
  const { upload, uploading } = useImageUpload();
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {photos.map((src, i) => (
          <div key={i} className="relative h-16 w-16 overflow-hidden rounded">
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
              className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-background/80 text-xs"
            >
              ×
            </button>
          </div>
        ))}
        <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded border border-dashed border-border/60 text-xs text-muted-foreground hover:text-foreground">
          {uploading ? "…" : "+ Add"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = await upload(file);
              if (url) onChange([...photos, url]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </div>
  );
};

const AdminTravel = () => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tableMissing, setTableMissing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Place | null>(null);
  const [draft, setDraft] = useState<Draft>({ year: "", story: "", photos: [], states: [] });
  const [geoStates, setGeoStates] = useState<string[] | null>(null); // null = not generated
  const [addCode, setAddCode] = useState("");
  const [addState, setAddState] = useState("");
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("places").select("*").order("sort_order");
    if (error) setTableMissing(true);
    if (data) setPlaces(data);
    setLoaded(true);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addable = useMemo(() => {
    const have = new Set(places.map((p) => p.code));
    return ALL_COUNTRIES.filter((c) => !have.has(c.code)).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [places]);

  const addCountry = async () => {
    const c = ALL_COUNTRIES.find((x) => x.code === addCode);
    if (!c) return;
    const { error } = await supabase.from("places").insert({
      code: c.code,
      iso3: c.iso3 as string,
      name: c.name,
      content: { year: "", story: [], photos: [], states: [] },
      sort_order: places.length,
    });
    if (error) {
      toast({ title: "Couldn't add country", description: error.message, variant: "destructive" });
      return;
    }
    setAddCode("");
    await load();
  };

  const openEdit = async (p: Place) => {
    const c = (p.content ?? {}) as {
      year?: string;
      story?: string[];
      photos?: string[];
      states?: { name: string; year?: string; story?: string[]; photos?: string[] }[];
    };
    setEditing(p);
    setDraft({
      year: c.year ?? "",
      story: toText(c.story),
      photos: c.photos ?? [],
      states: (c.states ?? []).map((s) => ({
        name: s.name,
        year: s.year ?? "",
        story: toText(s.story),
        photos: s.photos ?? [],
      })),
    });
    setGeoStates(null);
    setAddState("");
    setOpen(true);
    // Load the country's available states (if its map has been generated).
    const res = await fetch(`/geo/${p.code}.json`).catch(() => null);
    if (res && res.ok) {
      const fc = await res.json();
      setGeoStates(
        (fc.features as { properties: { name: string } }[])
          .map((f) => f.properties.name)
          .sort((a, b) => a.localeCompare(b))
      );
    } else {
      setGeoStates(null);
    }
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    const content = {
      year: draft.year,
      story: toArr(draft.story),
      photos: draft.photos,
      states: draft.states.map((s) => ({
        name: s.name,
        year: s.year,
        story: toArr(s.story),
        photos: s.photos,
      })),
    };
    const { data, error } = await supabase
      .from("places")
      .update({ content })
      .eq("id", editing.id)
      .select();
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    if (!data || data.length === 0) {
      toast({
        title: "Nothing saved",
        description:
          "The update reached the server but changed no rows — your admin session has likely expired. Sign out and back in, then try again.",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Saved" });
    setOpen(false);
    await load();
  };

  const remove = async (p: Place) => {
    if (!confirm(`Remove ${p.name} from your travels?`)) return;
    await supabase.from("places").delete().eq("id", p.id);
    await load();
  };

  const setStateField = (i: number, patch: Partial<StateDraft>) =>
    setDraft((d) => ({
      ...d,
      states: d.states.map((s, j) => (j === i ? { ...s, ...patch } : s)),
    }));

  const addStateToDraft = () => {
    if (!addState || draft.states.some((s) => s.name === addState)) return;
    setDraft((d) => ({
      ...d,
      states: [...d.states, { name: addState, year: "", story: "", photos: [] }],
    }));
    setAddState("");
  };

  const availableStates = (geoStates ?? []).filter(
    (n) => !draft.states.some((s) => s.name === n)
  );

  if (!loaded) {
    return <p className="font-serif text-sm italic text-muted-foreground">Loading…</p>;
  }

  return (
    <div>
      {tableMissing && (
        <p className="mb-8 rounded border border-border/60 p-4 text-sm italic text-muted-foreground">
          The <code>places</code> table isn't there yet — apply the new migration
          (<code>supabase/migrations/…_places.sql</code>) and this will light up. The
          public map keeps using the bundled data until then.
        </p>
      )}

      {/* Add a country */}
      <div className="mb-12 flex flex-wrap items-end gap-3">
        <div>
          <label className="admin-label">Add a country you've visited</label>
          <select
            className="admin-field min-w-[16rem]"
            value={addCode}
            onChange={(e) => setAddCode(e.target.value)}
          >
            <option value="">Choose a country…</option>
            {addable.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button onClick={addCountry} disabled={!addCode} className="admin-button-primary">
          Add
        </button>
      </div>

      {/* Visited list */}
      {places.length === 0 ? (
        <p className="font-serif text-sm italic text-muted-foreground">
          No countries yet. Add one above.
        </p>
      ) : (
        <ul className="divide-y divide-border/50 border-y border-border/50">
          {places.map((p) => {
            const states = ((p.content as { states?: unknown[] })?.states ?? []).length;
            return (
              <li key={p.id} className="flex items-center justify-between gap-4 py-5">
                <div>
                  <p className="font-serif text-lg text-foreground">{p.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/60">
                    {states} {states === 1 ? "state" : "states"} logged
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} className="admin-button">
                    Edit
                  </button>
                  <button onClick={() => remove(p)} className="admin-button-danger">
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Editor */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">{editing?.name}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <label className="admin-label">Year(s)</label>
              <input
                className="admin-field"
                value={draft.year}
                onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))}
                placeholder="2025, or ongoing"
              />
            </div>

            <div>
              <label className="admin-label">Country story (blank line between paragraphs)</label>
              <textarea
                className="admin-textarea min-h-[120px]"
                value={draft.story}
                onChange={(e) => setDraft((d) => ({ ...d, story: e.target.value }))}
              />
            </div>

            <div>
              <label className="admin-label">Country photos</label>
              <Photos photos={draft.photos} onChange={(photos) => setDraft((d) => ({ ...d, photos }))} />
            </div>

            {/* States */}
            <div className="border-t border-border/50 pt-6">
              <label className="admin-label">States / regions visited</label>

              {geoStates === null ? (
                <p className="mb-4 text-sm italic text-muted-foreground">
                  The state map for {editing?.name} hasn't been generated yet, so states
                  can't be added here. (I generate it from the terminal — just ask.)
                </p>
              ) : (
                <div className="mb-5 flex flex-wrap items-end gap-3">
                  <select
                    className="admin-field min-w-[14rem]"
                    value={addState}
                    onChange={(e) => setAddState(e.target.value)}
                  >
                    <option value="">Add a state…</option>
                    {availableStates.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={addStateToDraft} disabled={!addState} className="admin-button">
                    Add state
                  </button>
                </div>
              )}

              <div className="space-y-6">
                {draft.states.map((s, i) => (
                  <div key={s.name} className="rounded border border-border/50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-serif text-base text-foreground">{s.name}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({ ...d, states: d.states.filter((_, j) => j !== i) }))
                        }
                        className="text-xs uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-destructive"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="space-y-3">
                      <input
                        className="admin-field"
                        value={s.year}
                        onChange={(e) => setStateField(i, { year: e.target.value })}
                        placeholder="Year"
                      />
                      <textarea
                        className="admin-textarea min-h-[80px]"
                        value={s.story}
                        onChange={(e) => setStateField(i, { story: e.target.value })}
                        placeholder="Story (optional)"
                      />
                      <Photos photos={s.photos} onChange={(photos) => setStateField(i, { photos })} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-end gap-3 border-t border-border/60 bg-background px-6 py-4">
              <span className="mr-auto text-xs italic text-muted-foreground/70">
                Changes only save when you press Save.
              </span>
              <button onClick={() => setOpen(false)} className="admin-button">
                Cancel
              </button>
              <button onClick={save} disabled={saving} className="admin-button-primary">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminTravel;
