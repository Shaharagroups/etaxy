document.addEventListener('DOMContentLoaded',()=>{
 const container=document.getElementById('tripsContent');
 if(!container)return;
 const user=getCurrentUser();
 if(!user){container.innerHTML=`<div class="empty"><h3>Please Login</h3><p>Login to see your trip history.</p><a class="btn" href="login.html">Login</a></div>`;return}
 const draw=()=>{
  const all=getTrips(),trips=all.filter(t=>t.userEmail===user.email);
  if(!trips.length){container.innerHTML=`<div class="empty"><h3>No Trips Yet</h3><p>Your bookings will appear here after you book a ride.</p><a class="btn" href="booking.html">Book a Ride</a></div>`;return}
  const spent=trips.filter(t=>t.status!=='Cancelled').reduce((s,t)=>s+Number(t.total||0),0);
  container.innerHTML=`<div class="card" style="margin-bottom:18px"><h3>Total Completed/Active Spend</h3><div class="price">₹${spent.toFixed(2)}</div><p>${trips.length} booking(s)</p></div><div class="table-wrap"><table class="history-table"><thead><tr><th>Trip ID</th><th>Route</th><th>Cab</th><th>Distance</th><th>Fare</th><th>Status</th><th>Action</th></tr></thead><tbody>${trips.map(t=>`<tr><td>${t.id}</td><td>${t.pickup} → ${t.drop}</td><td>${t.cab}</td><td>${t.distance} km</td><td>₹${Number(t.total).toFixed(2)}</td><td><span class="status ${t.status==='Cancelled'?'status-cancelled':'status-confirmed'}">${t.status}</span></td><td>${t.status==='Confirmed'?`<button class="cancel-btn" data-cancel="${t.id}">Cancel</button>`:'—'}</td></tr>`).join('')}</tbody></table></div>`;
  container.querySelectorAll('[data-cancel]').forEach(btn=>btn.addEventListener('click',()=>{
   if(!confirm('Cancel this booking?'))return;
   const updated=getTrips().map(t=>t.id===btn.dataset.cancel&&t.userEmail===user.email?{...t,status:'Cancelled'}:t);
   saveTrips(updated);draw();
  }));
 };
 draw();
});
