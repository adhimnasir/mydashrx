// Coverage map v2: HQ star + separate desktop and phone label sets.
// Usage: node build_map2.mjs <mapwork dir> <output svg>
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const [, , work, outPath] = process.argv;
const require = createRequire(join(work, "package.json"));
const topojson = require("topojson-client");
const d3 = await import(join(work, "node_modules/d3-geo/dist/d3-geo.mjs"));
const us = JSON.parse(readFileSync(join(work, "node_modules/us-atlas/counties-10m.json"), "utf8"));
const byId = Object.fromEntries(topojson.feature(us, us.objects.counties).features.map(f => [f.id, f]));
const SERVED = [
  { id: "26163", name: "Wayne", href: "pharmacy-delivery-wayne-county.html" },
  { id: "26125", name: "Oakland", href: "pharmacy-delivery-oakland-county.html" },
  { id: "26099", name: "Macomb", href: "pharmacy-delivery-macomb-county.html" },
];
const NEIGHBORS = ["26093", "26161", "26115", "26049", "26087", "26147", "26157", "26091", "26075"];
const W = 900, H = 700, PAD = 36;
const projection = d3.geoMercator().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], { type: "FeatureCollection", features: SERVED.map(s => byId[s.id]) }).clipExtent([[0, 0], [W, H]]);
const path = d3.geoPath(projection).digits(1);
const pt = (lon, lat) => projection([lon, lat]).map(v => Math.round(v * 10) / 10);
// desk: [dx, dy, anchor] at 13px; mob: [dx, dy, anchor] at 30px
const CITIES = [
  { name: "Detroit", lat: 42.3314, lon: -83.0458, desk: [8, 4], mob: [10, 7] },
  { name: "Dearborn", lat: 42.3223, lon: -83.1763, desk: [-8, -8, "end"], mob: [-10, 7, "end"] },
  { name: "Livonia", lat: 42.3684, lon: -83.3527, desk: [0, -10, "middle"], mob: [-10, 7, "end"] },
  { name: "Canton", lat: 42.3087, lon: -83.4822, desk: [0, 16, "middle"], mob: null },
  { name: "Southfield", lat: 42.4734, lon: -83.2219, desk: [8, 4], mob: [10, 7] },
  { name: "Novi", lat: 42.4806, lon: -83.4755, desk: [0, -10, "middle"], mob: null },
  { name: "Pontiac", lat: 42.6389, lon: -83.2910, desk: [-8, 4, "end"], mob: [-10, 7, "end"] },
  { name: "Troy", lat: 42.6064, lon: -83.1498, desk: [8, 4], mob: [-10, 7, "end"] },
  { name: "Warren", lat: 42.5145, lon: -83.0147, desk: [8, 4], mob: [10, 7] },
  { name: "Sterling Heights", lat: 42.5803, lon: -83.0302, desk: [8, 4], mob: [10, 7] },
  { name: "St. Clair Shores", lat: 42.4970, lon: -82.8888, desk: [8, 4], mob: null },
  { name: "New Baltimore", lat: 42.6811, lon: -82.7369, desk: [-8, -8, "end"], mob: null },
  { name: "Wyandotte", lat: 42.2142, lon: -83.1499, desk: [8, 4], mob: null },
];
const HQ = { lat: 42.2575, lon: -83.2110 };
const star = (r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`); } return "M" + p.join("L") + "Z"; };
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let svg = `<svg class="coverage-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="map-title map-desc" xmlns="http://www.w3.org/2000/svg">`;
svg += `<title id="map-title">DashRx coverage map</title><desc id="map-desc">Map of southeast Michigan showing DashRx's delivery area: Wayne, Oakland, and Macomb counties. DashRx headquarters is in Allen Park.</desc>`;
svg += `<rect class="map-bg" width="${W}" height="${H}"/>`;
for (const id of NEIGHBORS) { const d = byId[id] && path(byId[id]); if (d) svg += `<path class="map-land" d="${d}"/>`; }
for (const s of SERVED) svg += `<a href="${s.href}" class="map-county" data-county="${s.name}" aria-label="${s.name} County: see cities and ZIP codes"><path d="${path(byId[s.id])}"/></a>`;
for (const s of SERVED) { const [x, y] = path.centroid(byId[s.id]).map(Math.round); const off = { Wayne: [-70, 120], Oakland: [0, -10], Macomb: [10, -40] }[s.name]; svg += `<text class="map-county-label cl-${s.name.toLowerCase()}" x="${x + off[0]}" y="${y + off[1]}" text-anchor="middle">${s.name.toUpperCase()} COUNTY</text>`; }
svg += `<g class="map-city">` + CITIES.map(c => { const [x, y] = pt(c.lon, c.lat); return `<circle${c.mob ? "" : ` class="c-minor"`} cx="${x}" cy="${y}" r="3.5"/>`; }).join("") + `</g>`;
const [hx, hy] = pt(HQ.lon, HQ.lat);
const labels = (cls, key) => `<g class="${cls}">` + CITIES.filter(c => c[key]).map(c => { const [x, y] = pt(c.lon, c.lat); const [dx, dy, a] = c[key]; return `<text class="map-city-label" x="${x + dx}" y="${y + dy}" text-anchor="${a || "start"}">${esc(c.name)}</text>`; }).join("") +
  (key === "desk" ? `<text class="map-hq-label" x="${hx - 16}" y="${hy + 26}" text-anchor="end">DashRx Headquarters</text>` : `<text class="map-hq-label" x="${hx}" y="${hy + 44}" text-anchor="middle">DashRx Headquarters</text>`) + `</g>`;
svg += labels("map-labels-desk", "desk") + labels("map-labels-mob", "mob");
svg += `<g class="map-hq" transform="translate(${hx} ${hy})"><path class="map-hq-star" d="${star(13)}"/></g>`;
const [lx, ly] = pt(-82.75, 42.42); svg += `<text class="map-water-label" x="${lx}" y="${ly}" text-anchor="middle">Lake St. Clair</text>`;
const [cx, cy] = pt(-82.9, 42.25); svg += `<text class="map-land-label" x="${cx}" y="${cy}" text-anchor="middle">ONTARIO, CANADA</text>`;
svg += `</svg>`;
writeFileSync(outPath, svg); console.log("svg bytes", svg.length, "hq", hx, hy);
