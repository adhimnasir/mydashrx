// Build an inline SVG coverage map for DashRx from us-atlas (Census) and world-atlas (Natural Earth).
// Usage: node build_map.mjs <mapwork dir> <output svg path>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const [, , work, outPath] = process.argv;
const require = createRequire(join(work, "package.json"));
const topojson = require("topojson-client");
const d3 = await import(join(work, "node_modules/d3-geo/dist/d3-geo.mjs"));

const us = JSON.parse(readFileSync(join(work, "node_modules/us-atlas/counties-10m.json"), "utf8"));
const counties = topojson.feature(us, us.objects.counties).features;
const byId = Object.fromEntries(counties.map(f => [f.id, f]));

const SERVED = [
  { id: "26163", name: "Wayne", href: "pharmacy-delivery-wayne-county.html" },
  { id: "26125", name: "Oakland", href: "pharmacy-delivery-oakland-county.html" },
  { id: "26099", name: "Macomb", href: "pharmacy-delivery-macomb-county.html" },
];
const NEIGHBORS = ["26093", "26161", "26115", "26049", "26087", "26147", "26157", "26091", "26075"];

const W = 900, H = 700, PAD = 36;
const served = { type: "FeatureCollection", features: SERVED.map(s => byId[s.id]) };
const projection = d3.geoMercator().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], served).clipExtent([[0, 0], [W, H]]);
const path = d3.geoPath(projection).digits(1);

const CITIES = [
  { name: "Detroit", lat: 42.3314, lon: -83.0458, dx: 8, dy: 4 },
  { name: "Dearborn", lat: 42.3223, lon: -83.1763, dx: -8, dy: -8, anchor: "end" },
  { name: "Livonia", lat: 42.3684, lon: -83.3527, dx: 0, dy: -10, anchor: "middle" },
  { name: "Canton", lat: 42.3087, lon: -83.4822, dx: 0, dy: 16, anchor: "middle" },
  { name: "Southfield", lat: 42.4734, lon: -83.2219, dx: 8, dy: 4 },
  { name: "Novi", lat: 42.4806, lon: -83.4755, dx: 0, dy: -10, anchor: "middle" },
  { name: "Pontiac", lat: 42.6389, lon: -83.2910, dx: -8, dy: 4, anchor: "end" },
  { name: "Troy", lat: 42.6064, lon: -83.1498, dx: 8, dy: 4 },
  { name: "Warren", lat: 42.5145, lon: -83.0147, dx: 8, dy: 4 },
  { name: "Sterling Heights", lat: 42.5803, lon: -83.0302, dx: 8, dy: 4 },
  { name: "St. Clair Shores", lat: 42.4970, lon: -82.8888, dx: 8, dy: 4 },
  { name: "New Baltimore", lat: 42.6811, lon: -82.7369, dx: -8, dy: -8, anchor: "end" },
  { name: "Wyandotte", lat: 42.2142, lon: -83.1499, dx: 8, dy: 4 },
];
const HQ = { name: "DashRx · Allen Park", lat: 42.2575, lon: -83.2110 };

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pt = (lon, lat) => projection([lon, lat]).map(v => Math.round(v * 10) / 10);

let svg = `<svg class="coverage-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="map-title map-desc" xmlns="http://www.w3.org/2000/svg">`;
svg += `<title id="map-title">DashRx coverage map</title>`;
svg += `<desc id="map-desc">Map of southeast Michigan showing DashRx's delivery area: Wayne, Oakland, and Macomb counties. Our office is in Allen Park.</desc>`;
svg += `<rect class="map-bg" width="${W}" height="${H}"/>`;
for (const id of NEIGHBORS) { const d = byId[id] && path(byId[id]); if (d) svg += `<path class="map-land" d="${d}"/>`; }
for (const s of SERVED) {
  svg += `<a href="${s.href}" class="map-county" data-county="${s.name}" aria-label="${s.name} County: see cities and ZIP codes">`;
  svg += `<path d="${path(byId[s.id])}"/></a>`;
}
for (const s of SERVED) {
  const [x, y] = path.centroid(byId[s.id]).map(v => Math.round(v));
  const off = { Wayne: [-70, 120], Oakland: [0, -10], Macomb: [10, -40] }[s.name];
  svg += `<text class="map-county-label" x="${x + off[0]}" y="${y + off[1]}" text-anchor="middle">${s.name.toUpperCase()} COUNTY</text>`;
}
for (const c of CITIES) {
  const [x, y] = pt(c.lon, c.lat);
  svg += `<g class="map-city"><circle cx="${x}" cy="${y}" r="3.5"/><text x="${x + c.dx}" y="${y + c.dy}" text-anchor="${c.anchor || "start"}">${esc(c.name)}</text></g>`;
}
const [hx, hy] = pt(HQ.lon, HQ.lat);
svg += `<g class="map-hq"><circle cx="${hx}" cy="${hy}" r="9"/><circle class="map-hq-dot" cx="${hx}" cy="${hy}" r="4"/>`;
svg += `<text x="${hx - 14}" y="${hy + 24}" text-anchor="end">${esc(HQ.name)}</text></g>`;
const [lx, ly] = pt(-82.75, 42.42);
svg += `<text class="map-water-label" x="${lx}" y="${ly}" text-anchor="middle">Lake St. Clair</text>`;
const [cx, cy] = pt(-82.9, 42.25);
svg += `<text class="map-land-label" x="${cx}" y="${cy}" text-anchor="middle">ONTARIO, CANADA</text>`;
svg += `</svg>`;
writeFileSync(outPath, svg);
console.log("svg bytes", svg.length);
for (const s of SERVED) console.log(s.name, "centroid", path.centroid(byId[s.id]).map(Math.round));
