document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('confirmation');
 const trip=JSON.parse(sessionStorage.getItem('etaxi_last_trip')||'null');
 if(!trip){el.innerHTML='<h2>No booking confirmation found</h2><p>Please book a ride first.</p><a class="btn" href="booking.html">Book a Ride</a>';return}
 el.innerHTML=`<div class="check">✓</div><h1>Booking Confirmed!</h1><p>Your ride has been booked successfully.</p>
 <div class="details"><div><strong>Booking ID</strong><span>${trip.id}</span></div><div><strong>Cab Type</strong><span>${trip.cab}</span></div><div><strong>Pickup</strong><span>${trip.pickup}</span></div><div><strong>Drop</strong><span>${trip.drop}</span></div><div><strong>Distance</strong><span>${trip.distance} km</span></div><div><strong>Total Fare</strong><span>₹${Number(trip.total).toFixed(2)}</span></div><div><strong>Driver</strong><span>${trip.driver}</span></div><div><strong>Driver Phone</strong><span>${trip.driverPhone}</span></div><div><strong>Vehicle</strong><span>${trip.vehicle}</span></div></div>
 <div style="margin-top:24px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn" href="trips.html">View My Trips</a><a class="btn btn-secondary" href="index.html">Home</a></div>`;
});
