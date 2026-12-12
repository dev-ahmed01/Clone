/* Open the trusted dashboard form immediately; credentials never enter the public page. */
(function () {
  'use strict';
  var value = typeof window.AE_DASHBOARD_ORIGIN === 'string' ? window.AE_DASHBOARD_ORIGIN.trim() : '';
  var origin;
  try {
    var url = new URL(value);
    var local = ['localhost', '127.0.0.1'].indexOf(url.hostname) !== -1;
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return;
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return;
    origin = url.origin;
  } catch (_) { return; }
  var loginUrl = new URL('/login', origin).href;
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/account-dialog.css?v=20261212b';
  document.head.appendChild(css);
  var dialog = document.createElement('dialog');
  dialog.className = 'ae-account-dialog';
  dialog.setAttribute('aria-label','Log in or sign up');
  dialog.innerHTML = '<section class="ae-account-embed"><iframe title="Log in or sign up" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe><div class="ae-account-frame-fallback" hidden><a href="#">Open secure login</a><button type="button">Close</button></div></section>';
  document.body.appendChild(dialog);
  var frame = dialog.querySelector('iframe');
  var fallback = dialog.querySelector('.ae-account-frame-fallback');
  fallback.querySelector('a').href = loginUrl;
  fallback.querySelector('button').addEventListener('click',function(){dialog.close()});
  var previousFocus = null, previousOverflow = '', timer = null;
  function openDialog(event) {
    if (!dialog.showModal || (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey))) return;
    if (event) event.preventDefault();
    if (dialog.open) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    fallback.hidden = true;
    frame.style.height = '570px';
    frame.src = new URL('/account-dialog?mode=' + 'login', origin).href;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    frame.focus();
    timer = setTimeout(function(){if(dialog.open)fallback.hidden=false},7000);
  }
  dialog.addEventListener('click',function(event) {
    if (event.target === dialog) {
      var box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close',function(){
    clearTimeout(timer);
    frame.removeAttribute('src');
    fallback.hidden = true;
    document.body.style.overflow = previousOverflow;
    if (previousFocus && previousFocus.focus) previousFocus.focus({preventScroll:true});
  });
  window.addEventListener('message',function(event){
    if (!dialog.open || event.origin !== origin || event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'accom-account-close') dialog.close();
    if (event.data.type === 'accom-account-height' && typeof event.data.height === 'number' && Number.isFinite(event.data.height)) {
      clearTimeout(timer);fallback.hidden=true;
      frame.style.height = Math.min(800,Math.max(200,event.data.height)) + 'px';
    }
    if (event.data.type === 'accom-account-signed-in' && ['/student','/admin'].includes(event.data.destination)) window.location.assign(new URL(event.data.destination,origin).href);
  });
  var anchors = document.querySelectorAll('.site-nav-login, .auth-dashboard-link, a[href="/login.html"], a[href="login.html"]');
  anchors.forEach(function(anchor){
    anchor.href = loginUrl;
    anchor.removeAttribute('hidden');
    anchor.setAttribute('aria-haspopup','dialog');
    anchor.setAttribute('aria-label','Log in or sign up for Accom');
    anchor.addEventListener('click',openDialog);
  });
  var notice = document.getElementById('login-availability');
  if (notice) notice.textContent = 'Continue to your secure Accom account.';
}());
