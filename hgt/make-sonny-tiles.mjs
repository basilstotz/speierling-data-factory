#!/usr/bin/env node

import fs from 'node:fs';
import { HGTDem } from '../modules/HGTDem.mjs'
import * as tilebelt from '@mapbox/tilebelt';
import pkg2 from 'xyz-affair';
const xyz = pkg2

//                     [ west,south],[east,north ]
//let bounds= [ [6.02260949059,45.7769477403],[10.4427014502,47.8308275417] ];

let bounds= { west:6.02260949059, south:45.7769477403, east: 10.4427014502,north: 47.8308275417}
//schweiz:
//   [ 45.7769477403,10.4427014502],
//    [ 47.8308275417,6.02260949059]



//let tile= tilebelt.pointToTile(lon,lat,zoom);

let hgtPath;
let tilePath;

function usage(){
    process.stderr.write('usage: ./make-sonny-tiles.mjs <hgtDir> <tileDir\n');
    process.exit(1);
}



if(!process.argv[2]){
    usage();
}else{
    hgtPath=process.argv[2];
    if(!hgtPath.endsWith('/'))hgtPath+='/';
    if(!fs.existsSync(hgtPath)){
        process.stderr.write('error: could not find "'+hgtPath+'"\n');
        process.exit(1);
    }
}

if(!process.argv[3]){
    usage();
}else{
    tilePath=process.argv[3];
    if(!tilePath.endsWith('/'))tilePath+='/';
    if(!fs.existsSync(tilePath)){
        process.stderr.write('error: could not find "'+tilePath+'"\n');
        process.exit(1);
    }
}

//console.log(hgtPath,tilePath);


				     

//console.log(hgt);
//await hgt.makeImage({ west: 7.5, east:7.8, south: 47.5, north:47.6 },12);
//await hgt.writeImage('bild.png');

function readHGTDir(path){
    let content=[];
    //N56W010.hgt
    fs.readdirSync(path).map(fileName => {  
	content.push(fileName)
    });
    return content
}


let formatLat= new Intl.NumberFormat('de-DE', { minimumIntegerDigits:2});
let formatLon= new Intl.NumberFormat('de-DE', { minimumIntegerDigits:3});

function makeFilename(lon,lat){
    let W,S;
    let LON,LAT;
    if(lon<0){
	W='W';
    }else{
	W='E'
    }
    if(lat<0){
	S='S';
    }else{
	S='N'
    }
    LAT=formatLat.format(Math.abs(Math.floor(lat)))
    LON=formatLon.format(Math.abs(Math.floor(lon)));
    let fn= S+LAT+W+LON+'.hgt'
    //console.log(lon,lat,fn)
    return fn
}

/*
onhgt 2 [ NaN, NaN, NaN, NaN ]
1 { x: 2434, y: 1616, z: 12 }
onhgt 2 [ NaN, NaN, NaN, NaN ]
1 { x: 2434, y: 1617, z: 12 }
onhgt 2 [ NaN, NaN, NaN, NaN ]
*/

function hgtToLL(fn){
    let W=fn.substring(0,1);
    let w=fn.substring(2,2);
    let N=fn.substring(3,1);
    let n=fn.substring(5,3);
    let ws;
    let ns;
    if(W=='W'){ws=-1}else{ws=1}
    if(N=='N'){ns=1}else{ws=-1}
    let lon = ws*Number(w);
    let lat = ns*Number(n);
    return [ lon,lat ];
}



function existsHGT(lon,lat){
    let fn=makeFilename(lon,lat)
    let ans=files.includes(fn);
    //console.log('exist',lon,lat,fn,ans)
    return ans;
}

function tileIsOnHGT(tile){
    let bbox=tilebelt.tileToBBOX([ tile.x,tile.y,tile.z]);
    //console.log('onhgt',tile,' ***** ',bbox);
    let ans =
        (existsHGT(bbox[0],bbox[1]) &&
	 existsHGT(bbox[0],bbox[3]) &&
	 existsHGT(bbox[2],bbox[1]) &&
	 existsHGT(bbox[2],bbox[3]) );
    //console.log('ans', ans)
    return ans;	
}

function existsTile(x,y,z,path){
        if(!path.endsWith('/'))path=path+'/';
        let spath=path+z+'/'+x+'/'+y+'.png';
        return fs.existsSync(spath)
    }


async function makeTilesFromBBOX(bbox,zoom,tilePath){
    const south = bbox.south;
    const north = bbox.north;
    const west = bbox.west;
    const east = bbox.east;
    let tiles = xyz( [ [west,south], [east,north] ],zoom);
    let len=tiles.length
    let count=0;
    console.log(len);
    //process.stderr.write(len);
    let percent=Math.round(len/100);
    for(let i=0;i<len;i++){
	if(i%percent==0)process.stderr.write(Math.round(100*i/len)+'% ')
	let tile=tiles[i];
	//console.log(i,tile)
	if(tileIsOnHGT(tile)==true){
	    //console.log('2',tile);
            if(!existsTile(tile.x, tile.y, tile.z,tilePath)){
		//console.log('3',tile);
		//process.stderr.write('.');
		count++;
                await hgt.makeTile( tile.x, tile.y, tile.z);
                await hgt.writeTile(tilePath)
            }

        }
	if(count>10000)break;
    }
}

let hgt= new HGTDem(hgtPath);
let files=readHGTDir(hgtPath);
//console.log(files);
let bbox= { west: -25, south: 35, east: 34, north: 71 }
//let bbox= { west: 0.0, south: 43, east: 17.0 , north: 53 }


//console.log(tilebelt.tileToBBOX( [ 5,10,10]))

await makeTilesFromBBOX(bbox,12,tilePath);


//let files = readHGTDir(hgtPath);
//await hgt.makeTilesFromBBOX(bounds,12,tilePath);






/*
for(let lon=-5;lon<5;lon+=0.5){
    for(let lat=-5;lat<5;lat+=0.5){
	process.stdout.write(lat+' '+lon+' '+makeFilename(lon,lat)+'\n');
    }
}
*/
