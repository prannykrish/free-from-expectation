import { supabase } from "@/integrations/supabase/client";
import { VISITED, type VisitedCountry, type VisitedState } from "./visited";

/**
 * Loads visited countries from the `places` table (admin-managed). Falls back
 * to the bundled visited.json if the table isn't there yet or is empty — so
 * Explore keeps working before the migration is applied.
 */

type PlaceContent = {
  year?: string;
  story?: string[];
  photos?: string[];
  states?: VisitedState[];
};

export const loadVisitedCountries = async (): Promise<VisitedCountry[]> => {
  try {
    const { data, error } = await supabase.from("places").select("*").order("sort_order");
    if (error || !data || data.length === 0) return VISITED;
    return data.map((r) => {
      const c = (r.content ?? {}) as PlaceContent;
      return {
        code: r.code,
        iso3: r.iso3,
        name: r.name,
        year: c.year,
        story: c.story ?? [],
        photos: c.photos ?? [],
        states: c.states ?? [],
      };
    });
  } catch {
    return VISITED;
  }
};
