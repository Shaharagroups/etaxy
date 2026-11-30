// Validate the form, save a demo account locally, then submit the named contact fields to FormSubmit.
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('[data-toggle-password]').forEach(btn=>btn.addEventListener('click',()=>{const input=document.getElementById(btn.dataset.togglePassword);if(!input)return;const visible=input.type==='password';input.type=visible?'text':'password';btn.textContent=visible?'Hide':'Show';btn.setAttribute('aria-label',visible?'Hide password':'Show password');}));
 const form=document.getElementById('registerForm');
 if(!form)return;
 form.addEventListener('submit',e=>{
  const name=document.getElementById('name').value.trim();
  const email=document.getElementById('email').value.trim().toLowerCase();
  const mobile=document.getElementById('mobile').value.trim();
  const password=document.getElementById('password').value;
  const confirm=document.getElementById('confirmPassword').value;
  if(password!==confirm){e.preventDefault();showMessage('message','Passwords do not match.','error');return;}
  if(password.length<6){e.preventDefault();showMessage('message','Password must be at least 6 characters.','error');return;}
  let users=[];try{users=JSON.parse(localStorage.getItem('etaxi_users')||'[]')}catch{users=[]}
  if(users.some(u=>u.email===email)){e.preventDefault();showMessage('message','This email is already registered.','error');return;}
  // Keep a demo account for local login. Password is NOT sent to the email form.
  users.push({name,email,mobile,password});localStorage.setItem('etaxi_users',JSON.stringify(users));
  // Allow normal form submission to FormSubmit after local validation.
 });
});
