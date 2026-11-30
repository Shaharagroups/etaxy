document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  const pickupInput = document.getElementById('pickup');
  const dropInput = document.getElementById('drop');
  const pickupList = document.getElementById('pickupSuggestions');
  const dropList = document.getElementById('dropSuggestions');
  const distanceInput = document.getElementById('distance');
  const status = document.getElementById('routeStatus');
  const cabSelect = document.getElementById('cab');
  const fuelSelect = document.getElementById('fuel');
  const fuelField = document.getElementById('fuelField');
  const mapBox = document.getElementById('routeMap');
  const reminder = document.getElementById('accountReminder');
  const registerLink = document.getElementById('registerLink');
  const signedInUser = getCurrentUser();
  if (signedInUser && registerLink) { registerLink.textContent = 'Profile Dashboard'; registerLink.href = 'trips.html'; registerLink.classList.remove('nav-register'); }
  if (signedInUser && reminder) reminder.innerHTML = '<div class="reminder-icon">👤</div><div class="reminder-copy"><strong>Welcome back!</strong><p>Your account is ready. You can book your ride now.</p></div><div class="reminder-actions"><a class="btn btn-small" href="trips.html">Profile Dashboard</a><button type="button" class="reminder-dismiss" id="dismissReminder">×</button></div>';
  document.getElementById('dismissReminder')?.addEventListener('click', () => reminder?.remove());
  const currentLocationButton = document.getElementById('useCurrentLocation');

  const params = new URLSearchParams(location.search);
  if (params.get('cab') && ['Bike','Women Captain','Scooty','Auto','Mini','Sedan'].includes(params.get('cab'))) cabSelect.value = params.get('cab');
  const referenceFare2Km = {Bike:43,'Women Captain':43,Scooty:50,Auto:75,Mini:125,Sedan:145};
  const extraKmRate = {Bike:12,'Women Captain':12,Scooty:14,Auto:18,Mini:25,Sedan:28};
  const fuelAdjust = {Petrol:1,Diesel:0.97,CNG:0.90,EV:0.85};
  function updateFuelVisibility(){ const isCar=['Mini','Sedan'].includes(cabSelect.value); fuelField.style.display=isCar?'':'none'; fuelSelect.required=isCar; fuelSelect.disabled=!isCar; }
  cabSelect.addEventListener('change',updateFuelVisibility); updateFuelVisibility();
  let pickupPlace = null, dropPlace = null, map = null, routeLine = null, pickupMarker = null, dropMarker = null;
  let pickupTimer, dropTimer, routeRequest = 0;
  const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const statusMsg = (msg, type='info') => { status.textContent = msg; status.className = `route-status ${type}`; };
  async function searchPlaces(query, near=null) {
    const params = new URLSearchParams({q:query,format:'json',addressdetails:'1',limit:'6',countrycodes:'in'});
    if (near) { const lat=near.lat, lon=near.lon; params.set('viewbox',`${lon-0.7},${lat+0.7},${lon+0.7},${lat-0.7}`); params.set('bounded','1'); }
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {headers:{'Accept':'application/json'}});
    if(!res.ok) throw new Error('Location search failed');
    return await res.json();
  }
  async function fillPickupFromCoordinates(lat, lon) {
    statusMsg('Finding your current address…');
    try {
      const params = new URLSearchParams({lat:String(lat), lon:String(lon), format:'json', addressdetails:'1'});
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {headers:{'Accept':'application/json'}});
      if (!res.ok) throw new Error('Reverse geocoding failed');
      const data = await res.json();
      const address = data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
      pickupPlace = {name:address, lat:Number(lat), lon:Number(lon)};
      pickupInput.value = address;
      pickupList.style.display = 'none';
      dropPlace = null; dropInput.value = ''; dropInput.disabled = false;
      distanceInput.value = ''; mapBox.style.display = 'none';
      document.getElementById('dropHelp').textContent = 'Pickup location detected. Search your destination across India.';
      statusMsg('Current location set as pickup. Now choose your drop location.','success');
    } catch (err) {
      pickupInput.value = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
      pickupPlace = {name:pickupInput.value, lat:Number(lat), lon:Number(lon)};
      dropPlace = null; dropInput.value = ''; dropInput.disabled = false;
      statusMsg('GPS location found, but address lookup failed. Coordinates are used for pickup.','success');
    }
  }
  function detectCurrentLocation() {
    if (!navigator.geolocation) { statusMsg('Geolocation is not supported in this browser. Search pickup manually.','error'); return; }
    currentLocationButton.disabled = true;
    currentLocationButton.textContent = '📍 Detecting Location…';
    statusMsg('Please allow location access in your browser.');
    navigator.geolocation.getCurrentPosition(async position => {
      await fillPickupFromCoordinates(position.coords.latitude, position.coords.longitude);
      currentLocationButton.disabled = false;
      currentLocationButton.textContent = '📍 Use My Current Location';
    }, error => {
      currentLocationButton.disabled = false;
      currentLocationButton.textContent = '📍 Use My Current Location';
      const messages = {1:'Location permission denied. Allow location access or search pickup manually.',2:'Your location could not be detected. Try again or search manually.',3:'Location request timed out. Try again or search manually.'};
      statusMsg(messages[error.code] || 'Could not detect location. Please search manually.','error');
    }, {enableHighAccuracy:true, timeout:15000, maximumAge:60000});
  }
  currentLocationButton?.addEventListener('click', detectCurrentLocation);
  function showSuggestions(list, items, choose) {
    list.innerHTML = items.map((p,i)=>`<button type="button" class="suggestion-item" data-index="${i}"><strong>${escapeHTML(p.name || p.display_name.split(',')[0])}</strong><small>${escapeHTML(p.display_name)}</small></button>`).join('');
    list.style.display = items.length ? 'block' : 'none';
    list.querySelectorAll('.suggestion-item').forEach(btn=>btn.addEventListener('click',()=>choose(items[Number(btn.dataset.index)])));
  }
  function hideLists(){pickupList.style.display='none';dropList.style.display='none';}
  pickupInput.addEventListener('input',()=>{
    pickupPlace=null; dropPlace=null; dropInput.value=''; dropInput.disabled=true; distanceInput.value=''; mapBox.style.display='none'; statusMsg('');
    clearTimeout(pickupTimer); const q=pickupInput.value.trim();
    if(q.length<3){pickupList.style.display='none';return;}
    pickupTimer=setTimeout(async()=>{try{const places=await searchPlaces(q);showSuggestions(pickupList,places,p=>{pickupPlace={name:p.display_name,lat:Number(p.lat),lon:Number(p.lon)};pickupInput.value=p.display_name;pickupList.style.display='none';dropInput.disabled=false;document.getElementById('dropHelp').textContent='Drop suggestions are limited to the selected pickup area. Search another destination across India if needed.';dropInput.focus();});}catch{statusMsg('Location search is temporarily unavailable. Please try again.','error');}},350);
  });
  dropInput.addEventListener('input',()=>{
    dropPlace=null;distanceInput.value='';mapBox.style.display='none';statusMsg('');clearTimeout(dropTimer);const q=dropInput.value.trim();
    if(!pickupPlace||q.length<3){dropList.style.display='none';return;}
    dropTimer=setTimeout(async()=>{try{const nearby=await searchPlaces(q,pickupPlace);showSuggestions(dropList,nearby,p=>{dropPlace={name:p.display_name,lat:Number(p.lat),lon:Number(p.lon)};dropInput.value=p.display_name;dropList.style.display='none';calculateRoute();});}catch{statusMsg('Drop location search is temporarily unavailable.','error');}},350);
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.location-field'))hideLists();});
  async function calculateRoute(){
    const id=++routeRequest;if(!pickupPlace||!dropPlace)return;
    statusMsg('Calculating road distance…');
    try{const url=`https://router.project-osrm.org/route/v1/driving/${pickupPlace.lon},${pickupPlace.lat};${dropPlace.lon},${dropPlace.lat}?overview=full&geometries=geojson`;
      const res=await fetch(url);if(!res.ok)throw new Error('Route error');const data=await res.json();if(id!==routeRequest)return;if(!data.routes?.length)throw new Error('No route');
      const meters=Number(data.routes[0].distance); const km=meters/1000; distanceInput.value=km.toFixed(2); statusMsg(`Road distance calculated: ${km.toFixed(2)} km`,'success');drawMap(data.routes[0].geometry.coordinates);
    }catch{if(id!==routeRequest)return;statusMsg('Could not calculate road distance. Please choose clearer locations.','error');distanceInput.value='';}
  }
  function drawMap(coords){
    mapBox.style.display='block';if(!window.L)return;const points=coords.map(c=>[c[1],c[0]]);
    if(!map){map=L.map(mapBox).setView(points[0],12);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);}
    if(routeLine)map.removeLayer(routeLine);if(pickupMarker)map.removeLayer(pickupMarker);if(dropMarker)map.removeLayer(dropMarker);
    routeLine=L.polyline(points,{color:'#ffc400',weight:6}).addTo(map);pickupMarker=L.marker(points[0]).addTo(map).bindPopup('Pickup');dropMarker=L.marker(points[points.length-1]).addTo(map).bindPopup('Drop');map.fitBounds(routeLine.getBounds(),{padding:[25,25]});setTimeout(()=>map.invalidateSize(),120);
  }
  // Attempt automatic pickup detection when the booking page opens; button remains as fallback.
  if (navigator.geolocation) detectCurrentLocation();
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!pickupPlace||!dropPlace){showMessage('message','Please select Pickup and Drop from the location suggestions.','error');return;}
    if(pickupPlace.lat===dropPlace.lat&&pickupPlace.lon===dropPlace.lon){showMessage('message','Pickup and drop locations must be different.','error');return;}
    const cab=cabSelect.value,fuel=['Mini','Sedan'].includes(cab)?fuelSelect.value:'Standard',distance=Number(distanceInput.value),dateTime=document.getElementById('dateTime').value;
    if(!Number.isFinite(distance)||distance<=0){showMessage('message','Road distance is not ready. Please select locations again.','error');return;}
    const fuelMultiplier=fuel==='Standard'?1:fuelAdjust[fuel],referenceFare=referenceFare2Km[cab],perKmRate=extraKmRate[cab]*fuelMultiplier,extraDistance=Math.max(0,distance-2),distanceCharge=referenceFare+extraDistance*perKmRate,total=Math.round(distanceCharge*100)/100;
    const estimate={pickup:pickupPlace.name,drop:dropPlace.name,pickupCoords:{lat:pickupPlace.lat,lon:pickupPlace.lon},dropCoords:{lat:dropPlace.lat,lon:dropPlace.lon},cab,fuel,perKmRate,distance,dateTime,referenceFare,distanceCharge,total};sessionStorage.setItem('etaxi_estimate',JSON.stringify(estimate));
    const box=document.getElementById('estimateBox');box.innerHTML=`<div class="fare-estimate"><h3>Fare Estimate</h3><div class="estimate-row"><span>Cab type</span><strong>${cab}</strong></div><div class="estimate-row"><span>Fuel type</span><strong>${fuel==='Standard'?'—':fuel}</strong></div><div class="estimate-row"><span>2 KM reference fare</span><strong>₹${referenceFare.toFixed(2)}</strong></div><div class="estimate-row"><span>Extra distance (${Math.max(0,distance-2).toFixed(2)} km × ₹${perKmRate.toFixed(2)}/km)</span><strong>₹${(extraDistance*perKmRate).toFixed(2)}</strong></div><div class="estimate-row estimate-total"><span>Total Fare</span><strong>₹${total.toFixed(2)}</strong></div><button class="btn btn-full" id="confirmBooking" style="margin-top:18px">Confirm Booking</button><p class="guest-note">You can confirm this ride without creating an account.</p></div>`;
    document.getElementById('confirmBooking').addEventListener('click',()=>{const user=getCurrentUser();const trip={id:String(Date.now()).slice(-7),userEmail:user?.email||'Guest',userName:user?.name||'Guest',...estimate,status:'Confirmed',createdAt:new Date().toLocaleString(),driver:'Ravi Kumar',driverPhone:'9840011044',vehicle:'TN 10 HH 3395'};const trips=getTrips();trips.unshift(trip);saveTrips(trips);sessionStorage.setItem('etaxi_last_trip',JSON.stringify(trip));location.href='confirmation.html';});
  });
});
