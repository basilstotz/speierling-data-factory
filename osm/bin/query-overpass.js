
//usage
//echo "[timeout:900][out:json];node(43,7,44,8)[\"species\"~\".*[Ss]orbus.*[Dd]omestica.*\"];out meta;" | node query-overpass.js

function query_overpass(query){


    //let url="https://overpass-api.de/api/interpreter";
    let url="https://api.overpass.ch/v1/ovp_h1e5hmQpQoagCdAzXxXawzooz4a78i5L/interpreter"
    fetch(
	url,
	{
	    method: "POST",
	    body: "data=" + encodeURIComponent(query),
	    headers: {
		"Content-Type": "application/json",
		"User-Agent": "speierling/0.1"
	    } 
	}
    ).then( (response) => {  if(response.ok){
	                        response.text().then( (text) => digest(text) )
                              }else{
	                        process.stderr.write( "Error code: "+response.status+"\n" )
			      }
		           }
	  ).catch((err) => {process.stderr.write(err+"\n")});
}


function overpassToGeo(result){

    // result: input string
    // return: geosjon output string
    
    let resu = JSON.parse(result);
    let elements=resu.elements;

    let geo={ "type": "FeatureCollection", "features": [] };

    for(let i=0;i<elements.length;i++){
	let element=elements[i];
	if(element.type=="node"){
	    let feature={ "type": "Feature",
			  "id": "node/"+element.id,
			  "properties": { "meta": {} },
			  "relations": [],
			  //"meta": {},
			  "geometry": {}
			};

	    //properties
	    let properties=feature.properties;
	    properties.type="node";
	    properties.id=element.id;
	    properties.tags=element.tags;

	    //meta
	    let meta=feature.properties.meta;
	    meta.timestamp=element.timestamp;
	    meta.version=element.version;
	    meta.changeset=element.changeset;
	    meta.user=element.user;
	    meta.uid=element.uid;

	    //geometry
	    let geometry=feature.geometry;
	    geometry.type="Point";
	    geometry.coordinates= [ element.lon, element.lat ];

	    geo.features.push(feature);
	}
    }
    return JSON.stringify(geo,null,2);
}    

function digest(antwort){
    if(antwort.startsWith("{")){
	let geo;
	if(geojson){
            geo =  overpassToGeo(antwort)
	}else{
	    geo = antwort
	}
	process.stdout.write(geo+"\n");
    }else{
	process.stdout.write(antwort+"\n")
    }
}

var geojson= true;
var args = process.argv.slice(2);
if(args[0])geojson=false;

var chunks = '';
process.stdin.on('readable', () => {
  let chunk;
  while (null !== (chunk = process.stdin.read())) {
      chunks+=chunk;
  }
});

process.stdin.on('end', () => {
    if(chunks!=''){
       query_overpass(chunks);
    }
});


//const querystring = require('node:querystring');
//import querystring from 'node:querystring';

/*
var query = `
  [bbox:30.618338,-96.323712,30.591028,-96.330826]
  [out:json]
  [timeout:90]
  ;
  way(30.626917110746, -96.348809105664, 30.634468750236, -96.339893442898);
  out geom;
`;
*/
/*
let lat1=40;
let lon1=5;

let lat2=lat1+5;
let lon2=lon1+5;

var query="[timeout:900][out:json];node("+lat1+","+lon1+","+lat2+","+lon2+")[\"species\"~\".*[Ss]orbus.*[Dd]omestica.*\"];out meta;"
*/


//var anfrage=querystring.stringify(query);
//var anfrage=encodeURIComponent(query);
//var anfrage=querystring.stringify({ data: query});

//console.log("***"+query+"***");
//console.log("***"+anfrage+"***");
/*
async function query_overpass(query){
    var anfrage=encodeURIComponent(query);
    var antwort=""
    antwort = await fetch(
	"https://overpass-api.de/api/interpreter",
	{
	    method: "POST",
	    //body: "data=" + encodeURIComponent(query),
	    body: "data=" + anfrage,
	    //body: anfrage,
	    headers: {
		"Content-Type": "application/json",
		"User-Agent": "speierling/0.1",
		//"Referrer-Policy": "strict-origin"
	    } 
	}
    ).then((data) => data.text()).catch((err) => {console.log(err)});
    toGeojson(antwort);
}
*/  
/*
var result={
  "version": 0.6,
  "generator": "Overpass API 0.7.62.11 87bfad18",
  "osm3s": {
    "timestamp_osm_base": "2026-05-21T12:59:26Z",
    "copyright": "The data included in this document is from www.openstreetmap.org. The data is made available under ODbL."
  },
  "elements": [
    {
      "type": "node",
      "id": 11309336014,
      "lat": 43.9255051,
      "lon": 7.9526105,
      "timestamp": "2025-01-05T00:07:55Z",
      "version": 2,
      "changeset": 161005967,
      "user": "martindick56",
      "uid": 2814669,
      "tags": {
        "circumference": "0.6",
        "leaf_cycle": "deciduous",
        "leaf_type": "broadleaved",
        "natural": "tree",
        "note": "data: November 2023, circumference estimated",
        "propagation": "natural",
        "species": "Sorbus domestica",
        "species:de": "Speierling"
      }
    }
  ]
}
var antwort=JSON.stringify(result);
*/

//console.log(result);


/*
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "id": "node/11309336014",
      "properties": {
        "type": "node",
        "id": "11309336014",
        "tags": {
          "circumference": "0.6",
          "leaf_cycle": "deciduous",
          "leaf_type": "broadleaved",
          "natural": "tree",
          "note": "data: November 2023, circumference estimated",
          "propagation": "natural",
          "species": "Sorbus domestica",
          "species:de": "Speierling"
        },
        "relations": [],
        "meta": {
          "timestamp": "2025-01-05T00:07:55Z",
          "version": "2",
          "changeset": "161005967",
          "user": "martindick56",
          "uid": "2814669"
        }
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          7.9526105,
          43.9255051
        ]
      }
    }
  ]
}
*/
