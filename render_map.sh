#!/bin/bash
# usage: render_map.sh <svg> <png>
d=$(cd "$(dirname "$0")" && pwd); { echo '<!doctype html><meta charset="utf-8"><style>'; cat "$d/map-style.css"; echo '</style><body>'; cat "$1"; } > "$d/map-preview.html"
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});await p.goto('file://$d/map-preview.html');await p.screenshot({path:'$2'});await b.close();})()"
