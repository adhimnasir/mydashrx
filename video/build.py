import base64, re, sys
d = sys.argv[1]
logo = 'data:image/png;base64,' + base64.b64encode(open(d + '/../logo_clean.png', 'rb').read()).decode()
svg = open(d + '/../coverage-map.svg', encoding='utf-8').read()
inner = re.sub(r'^<svg[^>]*>|</svg>$', '', svg)
inner = re.sub(r'<title.*?</title>|<desc.*?</desc>', '', inner)
inner = re.sub(r'<a href="[^"]*" class="map-county"[^>]*>', '<g class="map-county">', inner).replace('</a>', '</g>')
html = open(d + '/template.html', encoding='utf-8').read().replace('{{LOGO}}', logo).replace('{{MAP}}', inner)
open(d + '/video.html', 'w', encoding='utf-8').write(html)
print('built', len(html))
