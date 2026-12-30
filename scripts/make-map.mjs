#!/usr/bin/env node
/**
 * Draws the small area map on the Contact page (public/map.svg) from open
 * map data, in the site's own colours. It runs by hand, once per club; the
 * site never calls it.
 *
 * Why a drawing and not an embedded Google map: it loads with the page, it
 * never traps a finger that is trying to scroll, it asks nothing of a third
 * party, and it looks like the rest of the site. The map links out to Google
 * Maps for directions.
 *
 * Input: GeoJSON from Overture Maps (https://overturemaps.org), which is
 * built on OpenStreetMap. With their command-line tool:
 *
 *   pip install overturemaps
 *   for t in segment building land_use land water infrastructure; do
 *     overturemaps download --bbox=WEST,SOUTH,EAST,NORTH -f geojson --type=$t -o mapdata/$t.geojson
 *   done
 *
 * Then:
 *
 *   node scripts/make-map.mjs --data mapdata --center LON,LAT --width 1100
 *
 *   --data    folder holding the GeoJSON files above
 *   --center  longitude,latitude of the middle of the map (the club)
 *   --width   metres from the left edge to the right edge
 *   --shift   optional "EAST,NORTH" metres to slide the frame off-centre
 *   --service-near  keep service roads within this many metres of the centre
 *             (default 150); the rest are car-park aisles and are left out
 *   --out     output file (default public/map.svg)
 *   --names   also print where each named road crosses the frame, to help
 *             place labels
 *
 * It prints the image size and pin position to copy into `areaMap` in
 * data/site.json. Labels are not drawn here: they are HTML over the image
 * (see components/AreaMap.tsx), so their text stays a readable size on every
 * screen.
 *
 * The data is © OpenStreetMap contributors and Overture Maps Foundation, under
 * the ODbL. Keep the credit line in data/site.json next to the map.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith("--")) pairs.push([arg.slice(2), all[i + 1]?.startsWith("--") ? "true" : (all[i + 1] ?? "true")]);
    return pairs;
  }, []),
);
if (!args.data || !args.center) {
  console.error("usage: node scripts/make-map.mjs --data <folder> --center <lon,lat> [--width 1100] [--shift e,n] [--out public/map.svg] [--names]");
  process.exit(1);
}

const [LON0, LAT0] = args.center.split(",").map(Number);
const WIDTH_M = Number(args.width ?? 1100);
const [SHIFT_E, SHIFT_N] = (args.shift ?? "0,0").split(",").map(Number);
const OUT = args.out ?? "public/map.svg";
const W = 800;
const H = 600;
const SCALE = W / WIDTH_M; // SVG units per metre
const HEIGHT_M = H / SCALE;

// The site palette (app/globals.css).
const COLOR = {
  ground: "#dcebe6",
  developed: "#d3e5df",
  green: "#c5dfb9",
  water: "#a9ccc4",
  building: "#bfd3cd",
  landmark: "#9db5b0",
  casing: "#9db5b0",
  road: "#ffffff",
  highway: "#f0fad2",
  highwayCasing: "#86a35a",
  court: "#6f9a63",
  courtLine: "#ffffff",
};

/** Metres east and north of the centre, on a flat local grid. Fine at this size. */
const east = (lon) => (lon - LON0) * Math.cos((LAT0 * Math.PI) / 180) * 111_320;
const north = (lat) => (lat - LAT0) * 110_540;
const px = ([lon, lat]) => [
  (east(lon) - SHIFT_E + WIDTH_M / 2) * SCALE,
  (HEIGHT_M / 2 - (north(lat) - SHIFT_N)) * SCALE,
];

async function load(name) {
  try {
    return JSON.parse(await readFile(path.join(args.data, `${name}.geojson`), "utf8")).features;
  } catch {
    console.warn(`(no ${name}.geojson, skipping)`);
    return [];
  }
}

const nameOf = (feature) => feature.properties?.names?.primary ?? null;
const MARGIN = 40;
const inFrame = ([x, y]) => x > -MARGIN && x < W + MARGIN && y > -MARGIN && y < H + MARGIN;

/** Ramer-Douglas-Peucker, so a curve keeps its shape with far fewer points. */
function simplify(points, tolerance = 0.6) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy) || 1;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = Math.abs(dy * (points[i][0] - a[0]) - dx * (points[i][1] - a[1])) / length;
    if (d > worst) [worst, index] = [d, i];
  }
  if (worst <= tolerance) return [a, b];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

/**
 * A closed ring starts and ends on the same point, which gives the routine
 * above nothing to measure against. Split it at the point farthest from the
 * start and simplify the two halves.
 */
function simplifyRing(points, tolerance) {
  if (points.length < 5) return points;
  let far = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]);
    if (d > far) [far, index] = [d, i];
  }
  if (index === 0) return points;
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ];
}

const fmt = (n) => (Math.round(n * 10) / 10).toString();
const lineD = (points) => "M" + points.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L");

function linesOf(geometry) {
  if (geometry.type === "LineString") return [geometry.coordinates];
  if (geometry.type === "MultiLineString") return geometry.coordinates;
  return [];
}
function ringsOf(geometry) {
  if (geometry.type === "Polygon") return geometry.coordinates;
  if (geometry.type === "MultiPolygon") return geometry.coordinates.flat();
  return [];
}

/** One <path> for every line of a kind that touches the frame. */
function strokes(features) {
  const parts = [];
  for (const feature of features) {
    for (const line of linesOf(feature.geometry)) {
      const points = line.map(px);
      if (!points.some(inFrame)) continue;
      parts.push(lineD(simplify(points)));
    }
  }
  return parts.join("");
}
function fills(features, tolerance = 0.6) {
  const parts = [];
  for (const feature of features) {
    for (const ring of ringsOf(feature.geometry)) {
      const points = ring.map(px);
      if (!points.some(inFrame)) continue;
      parts.push(lineD(simplifyRing(points, tolerance).slice(0, -1)) + "Z");
    }
  }
  return parts.join("");
}

const [segments, buildings, landUse, land, water, infrastructure] = await Promise.all(
  ["segment", "building", "land_use", "land", "water", "infrastructure"].map(load),
);

// Service roads are mostly car-park aisles, which turn a small map into
// noise. Keep only the ones that reach the middle of the map: the club's own
// driveway.
const SERVICE_NEAR_M = Number(args["service-near"] ?? 150);
const nearCentre = (feature) =>
  linesOf(feature.geometry).some((line) =>
    line.some(([lon, lat]) => Math.hypot(east(lon), north(lat)) < SERVICE_NEAR_M),
  );
const roads = segments.filter(
  (f) =>
    f.properties.subtype === "road" &&
    (f.properties.class !== "service" || (f.properties.subclass !== "parking_aisle" && nearCentre(f))),
);
const byClass = (...classes) => roads.filter((f) => classes.includes(f.properties.class));
const classOf = (f) => f.properties.class;

const layers = [];
const add = (d, attrs) => {
  if (d) layers.push(`<path d="${d}" ${attrs}/>`);
};

// Ground cover.
add(fills(landUse.filter((f) => ["commercial", "retail", "industrial"].includes(classOf(f))), 1), `fill="${COLOR.developed}"`);
add(
  fills(
    [
      ...land.filter((f) => ["wood", "forest", "wetland", "grassland", "scrub"].includes(classOf(f))),
      ...landUse.filter((f) => ["park", "golf_course", "forest", "meadow", "playground"].includes(classOf(f))),
    ],
    1,
  ),
  `fill="${COLOR.green}"`,
);
add(fills(water.filter((f) => classOf(f) !== "swimming_pool"), 1), `fill="${COLOR.water}"`);
add(fills(infrastructure.filter((f) => classOf(f) === "parking"), 1), `fill="${COLOR.developed}"`);

// Buildings: small ones as a quiet texture, named ones a shade darker so the
// landmarks people steer by stand out.
add(fills(buildings.filter((f) => !nameOf(f)), 0.4), `fill="${COLOR.building}"`);
add(fills(buildings.filter((f) => nameOf(f)), 0.4), `fill="${COLOR.landmark}"`);

// Roads, minor first so the main ones sit on top at junctions.
const widths = { service: 2.2, residential: 4.2, unclassified: 4.2, tertiary: 5.5, secondary: 7, primary: 9, trunk: 10 };
const order = ["service", "residential", "unclassified", "tertiary", "secondary", "primary", "trunk"];
for (const cls of order) {
  const major = cls === "trunk" || cls === "primary";
  add(
    strokes(byClass(cls)),
    `fill="none" stroke="${major ? COLOR.highwayCasing : COLOR.casing}" stroke-width="${widths[cls] + 2}" stroke-linecap="round" stroke-linejoin="round"`,
  );
}
for (const cls of order) {
  const major = cls === "trunk" || cls === "primary";
  add(
    strokes(byClass(cls)),
    `fill="none" stroke="${major ? COLOR.highway : COLOR.road}" stroke-width="${widths[cls]}" stroke-linecap="round" stroke-linejoin="round"`,
  );
}

// The courts themselves, where the data has them (a sports pitch).
const courts = landUse.filter((f) => classOf(f) === "pitch");
add(fills(courts, 0.2), `fill="${COLOR.court}" stroke="${COLOR.courtLine}" stroke-width="1.5" stroke-linejoin="round"`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${COLOR.ground}"/>
${layers.join("\n")}
</svg>
`;
await writeFile(OUT, svg);

const percent = ([x, y]) => `{ "x": ${fmt((x / W) * 100)}, "y": ${fmt((y / H) * 100)} }`;
const middleOf = (ring) => [
  ring.reduce((sum, p) => sum + p[0], 0) / ring.length,
  ring.reduce((sum, p) => sum + p[1], 0) / ring.length,
];
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB), ${WIDTH_M} m by ${Math.round(HEIGHT_M)} m`);
console.log(`"width": ${W}, "height": ${H}`);
console.log(`centre, as a pin: ${percent(px([LON0, LAT0]))}`);
for (const court of courts) {
  const ring = ringsOf(court.geometry)[0].slice(0, -1).map(px);
  if (ring.some(inFrame)) console.log(`middle of the courts${nameOf(court) ? ` ("${nameOf(court)}")` : ""}, as a pin: ${percent(middleOf(ring))}`);
}

if (args.names) {
  // For each named road: the middle of its longest run inside the frame, and
  // the angle it runs at, as percentages of the image.
  const runs = new Map();
  for (const feature of roads) {
    const name = nameOf(feature);
    if (!name) continue;
    for (const line of linesOf(feature.geometry)) {
      const points = line.map(px).filter(([x, y]) => x > 0 && x < W && y > 0 && y < H);
      if (points.length < 2) continue;
      let length = 0;
      for (let i = 1; i < points.length; i++) length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      const entry = runs.get(name) ?? { length: 0, points: [], cls: classOf(feature) };
      entry.length += length;
      entry.points.push(...points);
      runs.set(name, entry);
    }
  }
  for (const [name, { length, points, cls }] of [...runs].sort((a, b) => b[1].length - a[1].length).slice(0, 25)) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const mid = points[Math.floor(points.length / 2)];
    const [first, last] = [points[0], points[points.length - 1]];
    const angle = (Math.atan2(last[1] - first[1], last[0] - first[0]) * 180) / Math.PI;
    console.log(
      `${name} (${cls}): about ${Math.round(length)} units; x ${fmt((Math.min(...xs) / W) * 100)}-${fmt((Math.max(...xs) / W) * 100)}%, y ${fmt((Math.min(...ys) / H) * 100)}-${fmt((Math.max(...ys) / H) * 100)}%; middle ${fmt((mid[0] / W) * 100)}%, ${fmt((mid[1] / H) * 100)}%; angle ${Math.round(angle)}°`,
    );
  }
  for (const feature of buildings.filter(nameOf)) {
    const middle = middleOf(ringsOf(feature.geometry)[0].slice(0, -1).map(px));
    if (inFrame(middle)) console.log(`building "${nameOf(feature)}": ${percent(middle)}`);
  }
}
