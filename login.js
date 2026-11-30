document.addEventListener('DOMContentLoaded',()=>{
 const form=document.getElementById('loginForm');
 if(!form)return;
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const email=document.getElementById('email').value.trim().toLowerCase();
  const password=document.getElementById('password').value;
  const user=getUsers().find(u=>u.email===email&&u.password===password);
  if(!user){showMessage('message','Incorrect email or password.','error');return}
  localStorage.setItem('etaxi_logged_user',JSON.stringify({name:user.name,email:user.email,mobile:user.mobile}));
  showMessage('message','Login successful. Opening booking page...','success');
  setTimeout(()=>location.href='booking.html',700);
 });
});
