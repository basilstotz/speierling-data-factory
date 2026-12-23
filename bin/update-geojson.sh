#!/bin/sh

set -e

DATA="../"

CACHE="${DATA}/cache"
ADDONS="${DATA}/addons"
HGT="${DATA}/hgt/data1"
NODE="${DATA}/node"
TILES="${DATA}/maps/tiles"

cd "$(dirname $0)/../."

pwd

#./bin/update-history.sh >> ./update-history/update-history.log

# ./bin/archive-stats.js ???????????????????????

#cp ./../../node/mediaIndex.json mediaIndex.json
#curl https://speierling.arglos.ch/node/mediaIndex.json 2>/dev/null  > "${ADDONS}/mediaIndex.json"

#            ./bin/process-elevation.js | \                                # unnötig

#do overpass and add history and nominatim
make -C ./osm update

# remove project
#find ../csv -name "Tabelle-*"|sort|tail -n1|xargs cat|csv2json > ../addons/project.json

# update media
make -C ./media/ media

#erstelle karten
cat osm/overpass.geojson | \
	    ./hgt/make-node-dems.mjs "${HGT}" "${NODE}" | \
	    ./maps/make-maps-images.mjs "${NODE}" "${TILES}" >/dev/null
    

# no  more used.	    ./bin/add-slope.js "${ADDONS}/slope.json" | \
# no more used  ./hgt/update-slope-addon.mjs "${HGT}" "${ADDONS}/slope.json" | \

#backup
if test -f $DATA/sorbusdomestica.geojson; then
    mkdir -p $DATA/backup
    cp $DATA/sorbusdomestica.geojson $DATA/backup/sorbusdomestica.geojson.$(date +%F_%R)
fi

#./osm/bin/cat-osm-geojson.sh "../$CACHE" | \
cat osm/overpass.geojson | \
            ./bin/check-tags.js | \
	    ./hgt/add-slope.mjs "${HGT}" | \
            ./bin/process-nominatim.js > tmp.geojson

cat tmp.geojson | \
            ./bin/add-media.js "${ADDONS}/mediaIndex.json" | \
            ./bin/add-historic.js   | \
            ./bin/process-history.js   |  \
	    ./bin/add-growth.js > "${DATA}/sorbusdomestica.geojson"

# remove project
#             ./bin/process-project.js "${ADDONS}/project.json" 2> "${DATA}/log/project.log" | \

#cat sorbusdomestica.geojson | ./bin/devel/reduce.js | ./bin/devel/flatten-tags.js > ./../../sorbusdomestica.geojsonqq


echo "done"

