import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { geoMercator, geoAlbersUsa, geoCentroid } from "d3-geo";
import worldTopo from "world-atlas/countries-110m.json";
import { TOTAL_COUNTRIES, type VisitedCountry } from "@/data/visited";
import { loadVisitedCountries } from "@/data/places";
import {
  PaperShell,
  Reveal,
  Mark,
  INK,
  INK_MUTED,
  ACCENT,
  PAPER,
  HAIR,
  EASE,
} from "@/components/paper";

/**
 * EXPLORE — an engraved atlas with drill-down.
 *
 * World view: countries I've been to are filled solid ink. Click one and the
 * map zooms into that country's states (lazy-loaded from public/geo/<code>.json,
 * generated only for visited countries). Visited states are inked; click one to
 * read its story. Country-level for the world, state-level inside.
 */

const GEO = worldTopo as unknown as Record<string, unknown>;
// Country frame matches the world map's footprint exactly.
const CW = 980;
const CH = 460;
const PAD = 28;

type FeatureCollection = { features: Array<{ properties: { name: string } }> };

const median = (nums: number[]) => {
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
};
// Shortest signed longitude difference, so antimeridian wrap doesn't blow up.
const lonDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
};

/**
 * Fit a projection to a country.
 *
 * The US uses geoAlbersUsa, which composes Alaska + Hawaii as insets so every
 * state stays in-frame. Every other country uses a mercator fitted to its MAIN
 * cluster of states — excluding far-flung territories (antimeridian-crossing
 * islands, overseas territories) from the fit math so the mainland fills and
 * centers the frame. (Those outliers still render, clipped if off-frame, and
 * remain reachable via the index.)
 */
const fitProjection = (fc: FeatureCollection, code: string | null) => {
  if (code === "840") {
    return geoAlbersUsa().fitExtent(
      [[PAD, PAD], [CW - PAD, CH - PAD]],
      { type: "FeatureCollection", features: fc.features } as never
    );
  }
  const feats = fc.features;
  const cents = feats.map((f) => geoCentroid(f as never) as [number, number]);
  const mLon = median(cents.map((c) => c[0]));
  const mLat = median(cents.map((c) => c[1]));
  let kept = feats.filter(
    (_, i) => Math.abs(lonDiff(cents[i][0], mLon)) < 55 && Math.abs(cents[i][1] - mLat) < 40
  );
  if (kept.length < 1) kept = feats;
  return geoMercator().fitExtent(
    [[PAD, PAD], [CW - PAD, CH - PAD]],
    { type: "FeatureCollection", features: kept } as never
  );
};

/** Floating mono label that follows the cursor over a shape. */
const Tooltip = ({ name, x, y }: { name: string; x: number; y: number }) => (
  <div
    className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[140%] whitespace-nowrap rounded-full px-3 py-1"
    style={{ left: x, top: y, background: INK }}
  >
    <span
      className="text-[0.6rem] font-light uppercase tracking-[0.2em]"
      style={{ color: PAPER, fontFamily: '"JetBrains Mono", monospace' }}
    >
      {name}
    </span>
  </div>
);

/** Shared story + photo block, used for a selected country or state. */
const StoryPanel = ({
  eyebrow,
  title,
  story,
  photos,
  onClose,
}: {
  eyebrow: string;
  title: string;
  story?: string[];
  photos?: string[];
  onClose: () => void;
}) => (
  <div className="border-t pt-10" style={{ borderColor: HAIR }}>
    <div className="flex items-baseline justify-between gap-4">
      <div>
        <Mark>{eyebrow}</Mark>
        <h2 className="mt-2 text-3xl font-light tracking-[-0.01em] md:text-5xl">{title}</h2>
      </div>
      <button onClick={onClose} className="transition-opacity duration-500 hover:opacity-60">
        <Mark>close ✕</Mark>
      </button>
    </div>

    {story && story.length > 0 ? (
      <div className="mt-7 max-w-2xl space-y-5 text-lg font-light leading-relaxed">
        {story.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    ) : (
      <p className="mt-7 text-lg font-light italic" style={{ color: INK_MUTED }}>
        Been here. The story's still being written.
      </p>
    )}

    {photos && photos.length > 0 && (
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        {photos.map((src, i) => (
          <div key={i} className="overflow-hidden rounded-xl" style={{ background: `${INK}0d` }}>
            <img
              src={src}
              alt={`${title} ${i + 1}`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    )}
  </div>
);

const Explore = () => {
  // visited countries (from the DB, falling back to the bundled list)
  const [countries, setCountries] = useState<VisitedCountry[]>([]);
  useEffect(() => {
    loadVisitedCountries().then(setCountries);
  }, []);
  const codes = useMemo(() => new Set(countries.map((c) => c.code)), [countries]);
  const findCountry = (code: string) => countries.find((c) => c.code === code);

  // drill state
  const [country, setCountry] = useState<string | null>(null);
  const [stateGeo, setStateGeo] = useState<FeatureCollection | null>(null);
  const [loadingStates, setLoadingStates] = useState(false);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  // hover tooltip
  const [hoverName, setHoverName] = useState<string | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const countryData = country ? findCountry(country) : null;
  const visitedStates = new Set((countryData?.states ?? []).map((s) => s.name));
  const stateStory =
    countryData && selectedState
      ? countryData.states?.find((s) => s.name === selectedState) ?? null
      : null;

  // Fit a fresh projection to the loaded country's main cluster.
  const projection = useMemo(
    () => (stateGeo ? fitProjection(stateGeo, country) : null),
    [stateGeo, country]
  );

  const enterCountry = (code: string) => {
    setCountry(code);
    setStateGeo(null);
    setSelectedState(null);
    setHoverName(null);
    setLoadingStates(true);
    fetch(`/geo/${code}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setStateGeo(d))
      .catch(() => setStateGeo(null))
      .finally(() => setLoadingStates(false));
  };

  const exitCountry = () => {
    setCountry(null);
    setStateGeo(null);
    setSelectedState(null);
    setHoverName(null);
  };

  const trackPos = (e: React.MouseEvent | React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  const visitedStateCount = countryData?.states?.length ?? 0;

  return (
    <PaperShell>
      <header className="sticky top-0 z-20 border-b" style={{ background: PAPER, borderColor: HAIR }}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
          <Link to="/" className="transition-opacity duration-500 hover:opacity-60">
            <Mark>← free from expectation</Mark>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16 md:px-10 md:pt-24">
        {/* Intro / country header */}
        <Reveal className="mx-auto max-w-4xl">
          {country && countryData ? (
            <>
              <button onClick={exitCountry} className="transition-opacity duration-500 hover:opacity-60">
                <Mark>← back to the world</Mark>
              </button>
              <h1 className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
                {countryData.name}
              </h1>
              {countryData.story && countryData.story.length > 0 && (
                <p className="mt-6 max-w-[52ch] text-lg font-light leading-relaxed" style={{ color: INK_MUTED }}>
                  {countryData.story[0]}
                </p>
              )}
              <p className="mt-6">
                <Mark>
                  {visitedStateCount} {visitedStateCount === 1 ? "place" : "places"} logged
                  {stateGeo ? ` · ${stateGeo.features.length} states` : ""}
                </Mark>
              </p>
            </>
          ) : (
            <>
              <Mark>Explore · the world</Mark>
              <h1 className="mt-6 max-w-[18ch] text-4xl font-light leading-[1.08] tracking-[-0.01em] md:text-6xl">
                I'm trying to see the whole world.
              </h1>
              <p className="mt-7 max-w-[50ch] text-lg font-light leading-relaxed md:text-xl" style={{ color: INK_MUTED }}>
                Not to collect it. Country by country, the goal is to be{" "}
                <em className="italic">changed</em> by a place — to let it see me back.
              </p>
              <p className="mt-6">
                <Mark>{countries.length} / {TOTAL_COUNTRIES} countries</Mark>
              </p>
            </>
          )}
        </Reveal>

        {/* Map */}
        <div className="relative mt-12 md:mt-16">
          <AnimatePresence mode="wait">
            {country ? (
              <motion.div
                key="country"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.08 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="relative"
                onMouseMove={trackPos}
                onPointerDown={trackPos}
                onMouseLeave={() => setHoverName(null)}
              >
                {/* Prominent back-to-world control */}
                <button
                  onClick={exitCountry}
                  className="mb-6 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-light transition-all duration-300 hover:opacity-70"
                  style={{ border: `1px solid ${INK}`, color: INK }}
                >
                  ← All countries
                </button>
                {loadingStates && (
                  <p className="py-32 text-center" style={{ color: INK_MUTED }}>
                    <Mark>drawing the map …</Mark>
                  </p>
                )}
                {stateGeo && projection && (
                  <ComposableMap
                    projection={projection as never}
                    width={CW}
                    height={CH}
                    style={{ width: "100%", height: "auto" }}
                  >
                    <Geographies geography={stateGeo as never}>
                      {({ geographies }) =>
                        geographies.map((geo) => {
                          const name = geo.properties.name as string;
                          const visited = visitedStates.has(name);
                          const fill =
                            selectedState === name ? ACCENT : visited ? INK : `${INK}10`;
                          return (
                            <Geography
                              key={geo.rsmKey}
                              geography={geo}
                              onMouseEnter={() => setHoverName(name)}
                              onMouseLeave={() => setHoverName(null)}
                              onClick={() => {
                                setHoverName(name);
                                if (visited) setSelectedState(name);
                              }}
                              style={{
                                default: {
                                  fill,
                                  stroke: `${INK}33`,
                                  strokeWidth: 0.4,
                                  outline: "none",
                                  cursor: visited ? "pointer" : "default",
                                  transition: "fill 0.4s ease",
                                },
                                hover: {
                                  fill: visited ? ACCENT : `${INK}1f`,
                                  stroke: `${INK}33`,
                                  strokeWidth: 0.4,
                                  outline: "none",
                                  cursor: visited ? "pointer" : "default",
                                },
                                pressed: { fill: ACCENT, outline: "none" },
                              }}
                            />
                          );
                        })
                      }
                    </Geographies>
                  </ComposableMap>
                )}
                {hoverName && <Tooltip name={hoverName} x={pos.x} y={pos.y} />}
              </motion.div>
            ) : (
              <motion.div
                key="world"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="relative"
                onMouseMove={trackPos}
                onPointerDown={trackPos}
                onMouseLeave={() => setHoverName(null)}
              >
                <ComposableMap
                  projection="geoEqualEarth"
                  projectionConfig={{ scale: 175 }}
                  width={980}
                  height={460}
                  style={{ width: "100%", height: "auto" }}
                >
                  <ZoomableGroup
                    zoom={1}
                    minZoom={1}
                    maxZoom={8}
                    filterZoomEvent={(evt) => (evt as { type: string }).type !== "wheel"}
                  >
                  <Geographies geography={GEO}>
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const code = String(geo.id);
                        const visited = codes.has(code);
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            onMouseEnter={() => setHoverName(geo.properties.name)}
                            onMouseLeave={() => setHoverName(null)}
                            onClick={() => {
                              // Touch has no hover — tap reveals the name, and enters if visited.
                              setHoverName(geo.properties.name);
                              if (visited) enterCountry(code);
                            }}
                            style={{
                              default: {
                                fill: visited ? INK : `${INK}10`,
                                stroke: `${INK}33`,
                                strokeWidth: 0.4,
                                outline: "none",
                                cursor: visited ? "pointer" : "default",
                                transition: "fill 0.4s ease",
                              },
                              hover: {
                                fill: visited ? ACCENT : `${INK}1f`,
                                stroke: `${INK}33`,
                                strokeWidth: 0.4,
                                outline: "none",
                                cursor: visited ? "pointer" : "default",
                              },
                              pressed: { fill: ACCENT, outline: "none" },
                            }}
                          />
                        );
                      })
                    }
                  </Geographies>
                  </ZoomableGroup>
                </ComposableMap>
                {hoverName && <Tooltip name={hoverName} x={pos.x} y={pos.y} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Detail area */}
        <div className="mx-auto mt-10 min-h-[2rem] max-w-4xl">
          <AnimatePresence mode="wait">
            {country ? (
              stateStory ? (
                <motion.div key={`s-${selectedState}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.6, ease: EASE }}>
                  <StoryPanel
                    eyebrow={stateStory.year ?? ""}
                    title={selectedState as string}
                    story={stateStory.story}
                    photos={stateStory.photos}
                    onClose={() => setSelectedState(null)}
                  />
                </motion.div>
              ) : (
                <motion.p key="state-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-base font-light italic" style={{ color: INK_MUTED }}>
                  {visitedStateCount > 0
                    ? "Tap an inked state to step inside it."
                    : "No states logged here yet."}
                </motion.p>
              )
            ) : (
              <motion.p key="country-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-base font-light italic" style={{ color: INK_MUTED }}>
                Tap a country in ink to zoom in.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Index — countries (world) or visited states (country) */}
        <div className="mx-auto mt-20 max-w-4xl border-t pt-10 md:mt-28" style={{ borderColor: HAIR }}>
          <Mark>{country ? "States visited" : "The index"}</Mark>
          <div className="mt-6 flex flex-wrap gap-x-3 gap-y-3">
            {country
              ? (countryData?.states ?? []).map((s) => {
                  const active = selectedState === s.name;
                  return (
                    <button
                      key={s.name}
                      onClick={() => setSelectedState(s.name)}
                      className="rounded-full px-4 py-1.5 text-sm font-light transition-all duration-300"
                      style={{
                        background: active ? INK : "transparent",
                        color: active ? PAPER : INK,
                        border: `1px solid ${active ? INK : HAIR}`,
                      }}
                    >
                      {s.name}
                    </button>
                  );
                })
              : [...countries]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((c) => (
                    <button
                      key={c.code}
                      onClick={() => enterCountry(c.code)}
                      className="rounded-full px-4 py-1.5 text-sm font-light transition-all duration-300"
                      style={{ background: "transparent", color: INK, border: `1px solid ${HAIR}` }}
                    >
                      {c.name}
                    </button>
                  ))}
            {country && (countryData?.states?.length ?? 0) === 0 && (
              <Mark>none yet</Mark>
            )}
          </div>
        </div>
      </main>
    </PaperShell>
  );
};

export default Explore;
