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

//  "https://overpass-api.de/api/interpreter",
    
  const response = await fetch('https://overpass-api.de/api/interpreter', {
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

// Example usage
getPointLanduse(47.3725, 8.5400)
  .then(landuses => {
    console.log('Landuse at point:', landuses); 
  })
  .catch(console.error);
