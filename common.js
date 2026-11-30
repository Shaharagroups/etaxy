// Shared multi-page navigation and helpers
document.addEventListener('DOMContentLoaded',()=>{
  const current=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('#nav a').forEach(a=>{if(a.getAttribute('href')===current)a.classList.add('active-page');});
  const toggle=document.getElementById('menuToggle');
  const nav=document.getElementById('nav');
  if(toggle&&nav){
    toggle.addEventListener('click',()=>{
      nav.classList.toggle('active');
      toggle.setAttribute('aria-expanded',nav.classList.contains('active'));
      toggle.textContent=nav.classList.contains('active')?'✕':'☰';
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      nav.classList.remove('active');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';
    }));
  }
});
function showMessage(target,text,type='info'){
  const el=document.getElementById(target);
  if(el)el.innerHTML=`<div class="notice notice-${type}">${text}</div>`;
}
function getUsers(){try{return JSON.parse(localStorage.getItem('etaxi_users')||'[]')}catch{return []}}
function saveUsers(users){localStorage.setItem('etaxi_users',JSON.stringify(users))}
function getTrips(){try{return JSON.parse(localStorage.getItem('etaxi_trips')||'[]')}catch{return []}}
function saveTrips(trips){localStorage.setItem('etaxi_trips',JSON.stringify(trips))}
function getCurrentUser(){try{return JSON.parse(localStorage.getItem('etaxi_logged_user')||'null')}catch{return null}}
function requireLogin(){if(!getCurrentUser()){location.href='login.html';return false}return true}
