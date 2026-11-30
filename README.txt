E-Taxi multi-page frontend demo

Files:
- index.html: home
- booking.html: booking form/fare estimate
- trips.html: trip history
- login.html: login
- register.html: registration
- confirmation.html: booking confirmation
- css/style.css: common responsive styles and animations
- js/common.js: mobile navigation and localStorage helper functions
- js/register.js, login.js, booking.js, trips.js, confirmation.js: page-specific scripts

Run:
Open index.html in a browser. For best local development, use VS Code Live Server.

Important demo limitations:
This is a frontend-only demo using localStorage. Passwords are stored in the browser and are not secure.
It does not connect to a backend database, real driver dispatch, maps, GPS, or payment gateway.

Account booking gate: booking page hides the booking form and shows Register/Login prompts when no logged-in demo user is found.
Registration: both Password and Confirm Password have independent Show/Hide toggles; password match and minimum-length checks are performed.

Demo note: localStorage authentication is not secure for production.
