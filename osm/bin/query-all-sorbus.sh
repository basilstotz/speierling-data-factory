#!/bin/sh

set -eu

if test -z "$1"; then
    echo "usage: query-all-sorbus.sh <cachedir>"
    exit 1
else
    if ! test -d "$1"; then
        echo "error: cachedir not found"
        exit 1
    fi
fi
CACHE_DIR="$1"

#CACHE_DIR="./cache"


mkdir -p $CACHE_DIR

cd $(dirname $0)/../.

retval=0;

query_part(){
    LAT1=$1
    LON1=$2
    LAT2=$(echo "$LAT1 + 5"|bc)
    LON2=$(echo "$LON1 + 5"|bc) 

    #QUERY="[timeout:900];node($LAT1,$LON1,$LAT2,$LON2)"'["natural"~"tree.*"]["species"~".*[Ss]orbus.*[Dd]omestica.*"];out meta;'
    #QUERY="[timeout:900];node($LAT1,$LON1,$LAT2,$LON2)"'["species"~".*[Ss]orbus.*[Dd]omestica.*"];out meta;'
    QUERY="[timeout:900][out:json];node($LAT1,$LON1,$LAT2,$LON2)"'["species"~".*([Ss]orbus|[Cc]ormus).*[Dd]omestica.*"];out meta;'

    FA=$(printf "%+04i" $LAT1)
    FO=$(printf "%+04i" $LON1)
    
    FILE="$CACHE_DIR/sorbus$FA$FO.json"

    if ! test -f $FILE;  then
	echo "  info: create $FILE"
	cp empty.geojson $FILE
    fi
    
    if test -n "$(find $FILE -prune -newer $OUTFILE)";  then
	touch ${FILE}.mark
    fi

    if test -f $FILE.mark; then
	echo "  info: query $FILE"    
	echo $QUERY | node ./bin/query-overpass.js > ${FILE}.tmp
	if test -z "$(find $FILE.tmp -empty)"; then
	    mv ${FILE}.tmp ${FILE}
	    echo "  info: update $FILE"
	    rm ${FILE}.mark
	    CHANGED=true
	else
	    echo "  error: update failed"
	    rm ${FILE}.tmp
	    retval=0
	    sleep 20
	fi
    fi
}

#start unten links
LAT=30    #bottom
LON=-10   #left

CHANGED=false;

OUTFILE="overpass.geojson"
if ! test -f $OUTFILE; then
    echo "  info: create $OUTFILE"
    touch $OUTFILE
    sleep 2
fi

for O in $(seq 0 9); do
    for A in $(seq 0 4); do
	LA=$(( LAT + 5 * A ))
	LO=$(( LON + 5 * O ))
	query_part $LA $LO
    done
done


if $CHANGED; then

    echo "  info: generate new overpass.geojson"
    geojson-merge ${CACHE_DIR}/sorbus*.json | \
        ./bin/add-history.js ${CACHE_DIR}/history.json  2>/dev/null | \
        ./bin/add-nominatim.cjs ${CACHE_DIR}/nominatim.json > $OUTFILE

fi
