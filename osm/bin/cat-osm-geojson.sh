#!/bin/sh

set -e

cd $(dirname $0)/../.

if test -z "$1"; then
    echo "usage: cat-osm.sh <cachedir>"
    exit 1
else
    if ! test -d "$1"; then
	echo "error: cachedir not found"
	echo "usage: cat-osm.sh <cachedir>"
	exit 1
    else
	CACHE="$1"
	fi
fi


#pwd

if test -f ${CACHE}/sorbus+045+005.json; then

geojson-merge ${CACHE}/sorbus*.json | \
	./bin/add-history.js ${CACHE}/history.json  2>/dev/null | \
	./bin/add-nominatim.cjs ${CACHE}/nominatim.json > overpass.geojson

else
    echo "error: files not found"
    exit 1
fi

#./bin/add-elevation.cjs ${CACHE}/elevation.json 2>/dev/null | \


