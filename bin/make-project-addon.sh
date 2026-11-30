#!/bin/sh
file=$(find ../csv -name "Tabelle-*" |sort|tail -n1 )
head -n3  $file
#which csv2json
csvtojson $file 
