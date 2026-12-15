#!/usr/bin/env node

const fs = require('fs');
//const { execSync } = require('child_process');

/*
function read(name){
    return fs.readFileSync(name,{encoding:'utf8', flag:'r'});
}
function write(name,data){
    fs.writeFileSync(name,data,{encoding:'utf8', flag:'w'});
}
function shell(command){
    //console.log(args);
    let opts= { encoding: 'utf8' };
    return execSync(command,[], opts);
}
*/


async function delay(delay){
    return new Promise(resolve => setTimeout(resolve, delay));
}


async function getPointLanduse(lat, lon) {
  const query = `
    [out:json][timeout:10];
    is_in(${lat},${lon})->.areas;
    (
      way(pivot.areas)["landuse"];
      relation(pivot.areas)["landuse"];
    );
    out tags;
  `;

  //let url='https://overpass-api.de/api/interpreter'  
  let url="https://api.overpass.ch/v1/ovp_h1e5hmQpQoagCdAzXxXawzooz4a78i5L/interpreter"
    
  const response = await fetch(url , {
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'speierling/0.1 (basil.stotz@gmail.com)' 
    },
    body: 'data=' + encodeURIComponent(query)
  });

  if (!response.ok) {
    throw new Error(`Overpass API error: ${response.status}`);
  }

  const data = await response.json();
  
  // Returns an array of matching landuse strings (e.g., ["residential"])
  return data.elements.map(el => el.tags.landuse);
}


async function addMeta(geodata){

    let count=0;
    
    var geo=JSON.parse(geodata);

    if (fs.existsSync(path)) {
	addons=JSON.parse(fs.readFileSync(path));
    } else {
	process.exit(1);
	//addons={};
    }

    
    for (let i=0;i<geo.features.length;i++){
	
	let item=geo.features[i];
	
        let id=item.id;
	
	if(!addons[id]&&count<200){
	    await delay(2100);
            count++;
            //process.stderr.write('get '+id);	    
	    changed=true;
	    process.stderr.write('add id: '+id+'\n');

	    var res;
	    
	    let lat=item.geometry.coordinates[1];
  	    let lon=item.geometry.coordinates[0];
            //nominatim
	    try{
		res= await getPointLanduse(lat,lon);
		console.log(res);
		if(res){
		    addons[id]=res
		}
	    }catch {
		process.stderr.write('lookup landuse failed\n')
		//count+=50;
	    }
	}else{
	    process.stderr.write('lookup landuse in cache\n')
	}
	
	if(addons[id])item.properties['landuse']=res;

    }
    
    if(true)fs.writeFileSync(path,JSON.stringify(addons,null,2)+'\n');
    process.stdout.write(JSON.stringify(geo,null,2)+'\n');
}

/*
async function doIt(){
    if (fs.existsSync(path)) {
	addons=JSON.parse(fs.readFileSync(path));
    } else {
	addons={};
    }
    await addMeta(chunks)
    if(true)fs.writeFileSync(path,JSON.stringify(addons));
}
*/

//var path='geojson-meta-cache.json';
let path=process.argv[2];
if(!path){
    process.stderr.write('usage: update-landuse.cjs <landcachecache>\n');
    process.exit(1);
}

var changed=false;
var addons;
    
var chunks = '';

process.stdin.on('readable', () => {
  let chunk;
  while (null !== (chunk = process.stdin.read())) {
      chunks+=chunk;
  }
});

process.stdin.on('end', () => {
    addMeta(chunks);
});


