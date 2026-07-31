import visitedData from "./visited.json";

/**
 * The visited-countries list — the single source of truth for Explore.
 * Drives which countries are highlighted on the world map and supplies the
 * stories/photos. Geometry for each country's states is generated separately
 * into public/geo/<code>.json by scripts/build-states.mjs.
 *
 * (This is front-end data for now; it's the shape the admin/`places` table
 * will eventually populate.)
 */

export type VisitedState = {
  name: string;
  year?: string;
  story?: string[];
  photos?: string[];
};

export type VisitedCountry = {
  code: string; // numeric ISO (matches world-atlas geo.id)
  iso3: string; // alpha-3 (for state geometry generation)
  name: string;
  year?: string;
  story?: string[];
  photos?: string[];
  states?: VisitedState[];
};

export const VISITED = visitedData as VisitedCountry[];

export const VISITED_CODES = new Set(VISITED.map((c) => c.code));

export const findCountry = (code: string) => VISITED.find((c) => c.code === code);

export const visitedStateNames = (code: string) =>
  new Set((findCountry(code)?.states ?? []).map((s) => s.name));

export const findState = (code: string, name: string) =>
  findCountry(code)?.states?.find((s) => s.name === name);

export const TOTAL_COUNTRIES = 195;
