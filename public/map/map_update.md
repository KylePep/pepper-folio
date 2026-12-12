# Project Map: Rebuild Tiles

1. Open Ubuntu from PowerShell and go to the project:
```bash
   wsl -d Ubuntu
   cd /mnt/c/Users/kaize/Downloads/project-map
```

2. Build the tiles:
```bash
   tippecanoe -o world.pmtiles --force \
     -Z0 -z8 --drop-densest-as-needed --extend-zooms-if-still-dropping \
     -L land:data/clean/land.geojson \
     -L biomes:data/clean/biomes.geojson \
     -L zones:data/clean/zones.geojson \
     -L rivers:data/clean/rivers.geojson \
     -L roads:data/clean/roads.geojson
```

3. Copy `world.pmtiles` (and `projects.geojson` if changed) to the portfolio's `public/map/`, then hard refresh (Ctrl+Shift+R).