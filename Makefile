.PHONY: update
update:
	./bin/update-geojson.sh

.PHONY: schweiz
schweiz:
	$(MAKE) -C ./osm schweiz
	./bin/update-geojson.sh

.PHONY: active
active:
	$(MAKE) -C ./osm active
	./bin/update-geojson.sh



init: ../Makefile
	./bin/init.sh

.PHONY: archive
archive:
	test -d ../archive || mkdir -p ../archive
	./bin/archive.sh	

