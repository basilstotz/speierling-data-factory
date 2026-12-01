update:
	./bin/query-all-sorbus.sh ../../cache
	./bin/cat-osm-geojson.sh ../../cache

schweiz:
	test -f ../../cache/sorbus+045+005.json && mv ../../cache/sorbus+045+005.json ../../cache/sorbus+045+005.json.$(date +%F);


active:
	find ../../cache/ -name "sorbus*" -size +100c -exec rm \{\} \;


all:
	rm ../../cache/sorbus*


prereqs:
	./bin/prereqs.sh

