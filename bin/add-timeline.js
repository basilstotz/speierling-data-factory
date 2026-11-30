#!/usr/bin/env node

function stderr(t){
    process.stderr.write(JSON.stringify(t,null,2)+"\n");
}
    
function martin(text){
    let trimmed=text.toString().trim();
    let cleaned=trimmed.replace(/(\r\n|\n|\r)/gm, " ");
    return cleaned;
}

function decimalYear(dateString){
    let date = new Date(dateString);
    let zeit=date.getFullYear()+(1.0/12.0)*date.getMonth()+(1.0/365.25)*(date.getDate()-1);
    return Math.round(zeit*1000)/1000.0
}


function clone(x){
    return JSON.parse(JSON.stringify(x))
}

class Timeline{
    constructor(geojson){
	this.geojson=geojson;
	this.timeline=makeTimeline(this.geojson);
    }
    
}

function makeTimeline(geoIn){

    //let regex = /(^id|^maintenance.*|^survey.*|^circumference|^height)/

    
    const  compare = (a, b) => {
	const bandA = decimalYear(a.timestamp);
	const bandB = decimalYear(b.timestamp);

	let comparison = 0;
	if (bandA > bandB) {
	    comparison = 1;
	} else if (bandA < bandB) {
	    comparison = -1;
	}
	return comparison;
    }

    // make indexed geoIn
    let indexed={};
    geoIn.features.forEach( (feature) => { indexed[feature.properties.id]=feature; });
    
    //create global timeline
    let timeline0=[];
    geoIn.features.forEach( (feature) => {
	let id=feature.properties.id;
	let diffs=feature.properties.history
        //let tags=feature.properties.tags;
	
	diffs.forEach( (line) => {
	    line["id"]=id;
	    timeline0.push(line);
	});
    });
    //filter tags
    let timeline=[];
    let regex = /(^maintenance.*|^survey.*|^circumference$|^height$)/g

    timeline0.forEach( (line) => {
	let hasKey=false;

	let id=line.id;
	let timestamp=line.timestamp;

	let out= { timestamp: timestamp, id: id }
	//console.log(line);	
	//process line
	for (let [key, value] of Object.entries(line)) {
	    
	    let matchedKey=key.match(regex);
	    if( matchedKey ){
		//process.stderr.write(matchedKey+"*"+key+"\n");
		if(!hasKey){
		    //console.log(line);
		    hasKey=true;
  		    let tags=indexed[id].properties.tags;
 		    //out["country"]=tags["addr:country"];
		    out["state"]=tags["addr:state"];
		    out["gemeinde"]=tags["addr:gemeinde"];
		    //out["gebiet"]=tags["speierlingproject:gebiet"];
		    if(tags["propagation"])out["propagation"]=tags["propagation"];		    
		}
		out[key]=value;
	    }
	}
	if(hasKey)timeline.push(out);

    });
    timeline.sort(compare);

    return timeline;
}


function selectTimeline(timeline,intervall){
    let out=[];
    timeline.forEach( (line) => {
	let timestamp=line.timestamp;
	if(timestamp.match(intervall))out.push(line)
    });
    return out
}	      

/*
// local to next
function compileTagesline(tageslines){
    // get baume, besuche, reisen
    let baum=[];
    let gemeinde=[];
    tageslines.forEach( (line) => {
	if(!baum.includes(line.id))baum.push(line.id)
	if(!gemeinde.includes(line.gemeinde))gemeinde.push(line.gemeinde)
    });
    let out = { baum: baum, gemeinde: gemeinde }
    //console.log(out);
    return out;
}
*/

function compileTimeline(timeline){

    
    let gBaum=[];
    let gGemeinde=[];
    
    const  makeReisen = (timeline) => {
	let reisen={};
	let nummer=0;
	timeline.forEach( (line) => {
	    let day=line.timestamp.slice(0,10);
	    if(!reisen[day]){
		reisen[day] = { timeline: [], baum: [], gemeinde: [] }
		nummer++;
	    }
	    line.reise=nummer;
	    
	    let heute=reisen[day]
	    heute.timeline.push(line);
	    if(!heute.baum.includes(line.id))heute.baum.push(line.id);
	    if(!heute.gemeinde.includes(line.gemeinde))heute.gemeinde.push(line.gemeinde);
	});
	
	return reisen
    }

    //const addLists = (reisen) {}

    // reisen = { timestamp1: [ line1,line2,....], timestamp2: [],,,,,,
    let reisen = makeReisen(timeline);

    //make full summay
    // compile  alle reisetage
    for (let [tag, heute] of Object.entries(reisen)) {

	let { timeline, baum, gemeinde } = heute;
	
	baum.forEach( (b) => { if(!gBaum.includes(b))gBaum.push(b) });
	gemeinde.forEach( (g) => {if(!gGemeinde.includes(g))gGemeinde.push(g)});

    };
    return { reise: reisen, timeline: timeline, baum: gBaum, gemeinde: gGemeinde }
}

function showSummary( reisen ){
    let start=reisen.timeline[0].timestamp.slice(0,10);;
    let stop=reisen.timeline[reisen.timeline.length-1].timestamp.slice(0,10);
    let gemeinden=reisen.gemeinde.length;
    let baume=reisen.baum.length;
    let anzReisen=reisen.timeline[reisen.timeline.length-1].reise+1;
    process.stdout.write('  Interval: '+start+' bis '+stop+'\n' );
    process.stdout.write(' Reisetage: '+anzReisen+'\n' );
    process.stdout.write(' Gemeinden: '+gemeinden+'\n' );
    process.stdout.write('     Bäume: '+baume+'\n' );
    process.stdout.write('\n' );
}

function showReisen(reisen){
    
   for (let [tag, heute] of Object.entries(reisen)) {

  
       console.log("*******************",tag,heute,heute.gemeinde);;
       process.stdout.write('  Am '+tag+' in '+heute.gemeinde.join(',')+' wurden '+heute.baum.length+' Bäume besucht\n' );
   
    };
 

}

//let indexed={};
let geoIn;

var chunks = '';
process.stdin.on('readable', () => {
  let chunk;
  while (null !== (chunk = process.stdin.read())) {
      chunks+=chunk;
  }
});
process.stdin.on('end', () => {
    geoIn = JSON.parse(chunks)
    // add indexed geoIn
    //geoIn.features.forEach( (feature) => { indexed[feature.properties.id]=feature; });
    geoIn.timeline = makeTimeline(geoIn)

    
    let propa= /(planted|natural|seed|succer|graft)/;
    //let timeline1= filterTimeline(geoIn.timeline,propa);
    let timeline=selectTimeline(geoIn.timeline,/2026-11-19/)
    //let f=/2026-11-19/;
    //console.log(selectTimeline(geoIn.timeline),f );
    //let res=compileTimeline(timeline)
    let uhu=compileTimeline(timeline);

    
    //console.log(uhu);
    //process.stdout.write(JSON.stringify(uhu,null,2));
    //showSummary(uhu);
    showReisen(uhu);
    
    //  let res = getSummaray(timeline,/.*/ );
		 /*
		 //console.log(res);
    //process.stdout.write(JSON.stringify(res ,null,2)+'\n');	    

    //makeSummary(res);
    let { baum:baum, commit, reise, gemeinde } = makeSummary(res);
    console.log('Commits: '+commit.length+'   Bäume: '+baum.length+'   Reisen: '+reise.length+'   Gemeinden: '+gemeinde.length)
    console.log("*********************************************************");
    //formatReisen(res);
    formatTimeline(res);	
*/
});






















//    let regex = /(^id|^maintenance.*|^survey.*|^circumference|^height)/
//    let propa= /(planted|natural|seed|succer|graft)/
/*
function filterTimeline(timeline,propa){
    let out=[];
    for(let i=0;i<timeline.length;i++){
	let dasda=timeline[i];
	
	let id=dasda.id;
	let timestamp=dasda.timestamp;
	
	let line={};
	let first=true;
	//console.log(indexed);
	let tags=indexed[id].properties.tags;

	if(tags.propagation&&tags.propagation.toString().match(propa)){

	    // tags filtern und original osm-tags hinzufügen
	    for (let [key, value] of Object.entries(dasda)) {
		let regex = /(^maintenance.*$|^survey.*$|^circumference$|^height$)/g
		let matchedKey=key.toString().match(regex);
		if( matchedKey && key!="id" && key!="timestamp" ){
		    //process.stderr.write(matchedKey+"*"+key+"\n");
		    if(first){ 
			first=false;
			line["timestamp"]=timestamp
			line["id"]=id
			//tags kopieren
			if(tags["propagation"])line["propagation"]=tags["propagation"];
			line["country"]=tags["addr:country"];
			line["state"]=tags["addr:state"];
			line["gemeinde"]=tags["addr:gemeinde"];
			line["gebiet"]=tags["speierlingproject:gebiet"];
		    }
		    line[key]=value;
		}
	    }
	    if(!first)out.push(line);
	}else{
	    //console.log("no propa");
	}
    }
    return out;
}
*/




function getSummaray(timeline,date){

    let filtered=[];

    //filter date regex
    for(let i=0;i<timeline.length;i++){
	let line=timeline[i];
	let timestamp=line.timestamp;
	if(timestamp.match(date)){
	    filtered.push(line);
	    //console.log(line);
	}
    }

    // besuchsliste = [ {id:"ddd",progagation:"gdfgdf",,,},{..},,,]              
    //// -->  baumliste = { id1: [zeit1,zeit2], id2: [zeit3] .... }
    //   reiseliste = { {id:"ddd",progagation:"gdfgdf",,,},,,, }
    
    //markiere max 1 besuch pro baum pro tag und erstelle ids der baumliste 
    let lastUpdate={}; //letzter update nach id
    let alleTree=[];
    let tree={}; //besuchszeiten nach id
    let places=[];
    let besuche=0; //anzahl besuche
    let maintenence=0
    let ids=[];
    let reise={};
    let alleReisen=[];
    
    console.log(filtered.length);

    for(let i=0;i<filtered.length;i++){
	let item = filtered[i];
	
	if(item.circumference||item.height||item["survey:date"]){
	    let id=item.id
	    let ort=item.gemeinde;

	    if(!tree[id])tree[id]=[];
//besuch
	    if(!lastUpdate[id]){
		besuche++;
		item.besuch=true;
		ids.push(item.id);
		tree[id].push(item.timestamp);
		lastUpdate[id]=item.timestamp;
		alleTree.push(item);
		//reise neue reise
		if(!reise[ort]){
		    item.reise=true;
		    reise[ort]=[];
		    reise[ort].push(item);
		    alleReisen.push(item);
		}
		
	    }else{
		// 2026-11-31 lastUpdate[id]!=item.timestamp
		//console.log("%%%%%",lastUpdate[id]);
		let itemShort=item.timestamp.slice(0,10).trim();
		let r=reise[ort];
		let lastUpdateShort=r[r.length-1].timestamp.toString().slice(0,10).trim();
		//console.log("%%%%%","+"+treeShort+"+"+itemShort+"+");
		if(itemShort!=lastUpdateShort){
		    //console.log(treeShort);
		    besuche++;
		    //item.besuch=true;
		    ids.push(item.id);
		    tree[id].push(item.timestamp);
		    lastUpdate[id]=item.timestamp;
		    alleTree.push(item);
		    //reise
		    let ort=item.gemeinde;
		    if(!reise[ort]){
			reise[ort]=[];
		    }
		    item.reise=true;
		    reise[ort].push(item);
		    alleReisen.push(item);
		   
		    
		}
	    }
	}
	if(item.maintenance)maintenence++;
	
    }

    
    let res= {
	//length: timeline.length,
	//anzahl: ids.length,
	//besuche: besuche,
	//ids: ids,
	baum: tree,
	besuche: alleTree,
	reisen: alleReisen,
	//reisenach: reise,
	//besuche: besuche
    }

    return res;
    //console.log(timeline.length,ids,tree,besuche);
}

function makeSummary(input){

    let besuche=input.besuche;
    let reisen=input.reisen;
    //let reisenach=input.reisenach;
    

    //ouput;
    let baum=[];
    let commit=[];
    let gemeinde=[];
    //let reise=[];
	//console.log(besuche);
    
    besuche.forEach( (besuch) => {
	let id=besuch.id;
	let gem=besuch.gemeinde;
	if(!baum.includes(id))baum.push(id);
	if(besuch.besuch==true)commit.push(besuch);
	if(!gemeinde.includes(gem))gemeinde.push(gem);
    });
    let res={ baum:baum,
	      commit:commit,
	      reise: reisen,
	      gemeinde: gemeinde
	    }
    //console.log(res);
    return res;
    
    //console.log(baum,commit,gemeinde);
    
    //let zReise=reisen.length;
    //let zCommit=commit.length;
    //let zGemeinde=gemeinde.length;
    //let zBaum=baum.length;
    //return { zCommit, zBaum, zReise, zGemeinde }
}


function formatTimeline(input){

    /*
      {
    timestamp: '2026-11-16T13:53:45Z',
    id: 10756777023,
    propagation: 'natural',
    country: 'Schweiz/Suisse/Svizzera/Svizra',
    state: 'Schaffhausen',
    gemeinde: 'Lohn (SH)',
    gebiet: 'Hinterhau1',
    circumference: '1.01',
    'survey:date': '2017-07-03',
    besuch: true,
    reise: true
  }
  */
    
    let keys = /(note|maintenance.*|survey.*|besuch)/ 
    //let reisen=input.reisen;
    let besuche=input.besuche;
    
    besuche.forEach( (besuch) => {
	let text='';
	for (let [key, value] of Object.entries(besuch)) {
	    if(key=='circumference'){text+=key+' '+value+' '}else
		if(key=='height'){text+=key+': '+value+' '}else{
		    text+='' 
		}
	}
	console.log(besuch);
    });


}

   /* 
    reisen.forEach( (reise) => {
	let rGemeinde=reise.gemeinde;
	let rTimestamp=reise.timestamp.slice(0,10);
	//console.log("%%%%%%%%%%%%%%%%%%%%%%%%",rGemeinde,rTimestamp);
	let tagestour=[];
	besuche.forEach( (besuch) => {
	    
	    let bGemeinde=besuch.gemeinde;
	    let bTimestamp=besuch.timestamp.slice(0,10);

//console.log("===========================",rGemeinde,bGemeinde,rTimestamp,bTimestamp);
	    if( (rGemeinde==bGemeinde) && ( rTimestamp==bTimestamp ) ){
		tagestour.push(besuch);
	    }
	});
	let tt= {
	    //length: timeline.length,
	    //anzahl: ids.length,
	    //besuche: besuche,
	    //ids: ids,
	    //baum: tree,
	    besuche: tagestour,
	    reisen: [reise],
	    //reisenach: reise,
	    //besuche: besuche
	}

 

	let { baum, commit, reiser, gemeinde } = makeSummary(tt);
	
	console.log('    Datum: '+reise.timestamp.slice(0,10)+
		    '  Gemeinde: '+reise.gemeinde+
		    '\t\tCommits: '+commit.length+
		    '   Baum: '+baum.length);
    });

}
*/

function formatReisen(input){

    let reisen=input.reisen;
    let besuche=input.besuche;
    //let reisenach=input.reisenach;
    //console.log(besuche);        
    reisen.forEach( (reise) => {
	let rGemeinde=reise.gemeinde;
	let rTimestamp=reise.timestamp.slice(0,10);
	//console.log("%%%%%%%%%%%%%%%%%%%%%%%%",rGemeinde,rTimestamp);
	let tagestour=[];
	besuche.forEach( (besuch) => {
	    
	    let bGemeinde=besuch.gemeinde;
	    let bTimestamp=besuch.timestamp.slice(0,10);

//console.log("===========================",rGemeinde,bGemeinde,rTimestamp,bTimestamp);
	    if( (rGemeinde==bGemeinde) && ( rTimestamp==bTimestamp ) ){
		tagestour.push(besuch);
	    }
	});
	let tt= {
	    //length: timeline.length,
	    //anzahl: ids.length,
	    //besuche: besuche,
	    //ids: ids,
	    //baum: tree,
	    besuche: tagestour,
	    reisen: [reise],
	    //reisenach: reise,
	    //besuche: besuche
	}

 

	let { baum, commit, reiser, gemeinde } = makeSummary(tt);
	
	console.log('    Datum: '+reise.timestamp.slice(0,10)+
		    '  Gemeinde: '+reise.gemeinde+
		    '\t\tCommits: '+commit.length+
		    '   Baum: '+baum.length);
    });

}
