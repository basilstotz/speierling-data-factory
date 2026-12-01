update:
	./bin/query-all-sorbus.sh ../../cache
#	./bin/cat-osm-geojson.sh ../../cache

schweiz:
	touch ../../cache/sorbus+045+005.json


active:
	find ../../cache/ -name "sorbus*" -size +100c -exec touch \{\} \;


all:
	touch ../../cache/sorbus*


prereqs:
	./bin/prereqs.sh

