# DashRx site: source files (not published)

This branch holds the scripts that produced the coverage map and the How it
works video on mydashrx.com. GitHub Pages publishes only `main`, so nothing
here appears on the live site.

## Coverage map (coverage.html)

The map on `coverage.html` is an inline SVG built from US Census county shapes
(`us-atlas`) and Natural Earth land/water (`world-atlas`), projected with
`d3-geo` (Mercator).

```bash
cd mapwork && npm install && cd ..
node build_map2.mjs mapwork coverage-map-v2.svg
./render_map.sh coverage-map-v2.svg map-preview.png   # optional preview (Playwright)
```

Then paste the new `<svg>` into `coverage.html`, replacing the old one inside
`<div class="map-frame">`.

- Desktop labels are `.map-labels-desk`; phone labels are `.map-labels-mob`.
- The headquarters marker is `.map-hq-star` (Allen Park).
- Minor cities carry `c-minor` and are hidden on phones.
- The phone-size rules (crop to the three counties, label sizes) live at the
  end of `css/site.css` on `main`, under `@media(max-width:700px)` for
  `#rx-ideas .map-frame`.

`build_map.mjs` / `coverage-map.svg` is the earlier, simpler map that the
video uses.

## How it works video (assets/how-it-works*.mp4/.webm)

An HTML/SVG animation driven by a deterministic `window.render(t)`, rendered
at 30 fps with Playwright, then encoded with ffmpeg.

```bash
python3 video/build.py video            # inlines logo + map -> video/video.html
node video/stills.js 5 20 41            # optional: check single frames (seconds)
node video/frames.js                    # renders video/frames/f00000.jpg ...
cd video
ffmpeg -y -framerate 30 -i frames/f%05d.jpg -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart -tune animation dashrx-how-it-works-1080p.mp4
ffmpeg -y -i dashrx-how-it-works-1080p.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart -tune animation dashrx-how-it-works-720p.mp4
ffmpeg -y -i dashrx-how-it-works-1080p.mp4 -vf scale=1280:720:flags=lanczos -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -deadline good -cpu-used 4 -an dashrx-how-it-works-720p.webm
```

On `main` these files are `assets/how-it-works.mp4` (1080p),
`assets/how-it-works-720p.mp4` and `assets/how-it-works-720p.webm`, plus
`assets/how-it-works-poster.jpg` (a frame from the video). When they change,
bump the `?v=` number on the video URLs in `how-it-works.html`.

The current cut runs about 53 seconds:

1. Four pickup drivers collect from 25 pharmacies.
2. The bags are sorted at the hub.
3. Ten drivers deliver 1,010 bags.
4. Proof of delivery: photo and signature.

## Other files

- `logo_original.png`: the logo as first supplied.
- `logo_clean.png` / `logo_clean_rgba.png`: the logo with its background
  removed (used for the transparent header logo and the video).
- `og.html`: the 1200×630 social share image template (`assets/og-image.jpg`
  on `main`).
