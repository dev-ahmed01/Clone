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
  css.href = '/account-dialog.css?v=20261212c';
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
  var previousFocus = null, previousOverflow = '', timer = null, settleTimer = null;
  var measuredHeight = 0;
  function revealFrame() {
    if (!dialog.open || !measuredHeight) return;
    clearTimeout(timer);
    fallback.hidden = true;
    frame.style.height = measuredHeight + 'px';
    // Commit the measured dimensions before the first visible animation.
    frame.getBoundingClientRect();
    dialog.classList.remove('ae-account-loading');
    dialog.classList.add('ae-account-ready');
    frame.focus({preventScroll:true});
  }
  function openDialog(event) {
    if (!dialog.showModal || (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey))) return;
    if (event) event.preventDefault();
    if (dialog.open) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    fallback.hidden = true;
    measuredHeight = 0;
    dialog.classList.remove('ae-account-ready');
    dialog.classList.add('ae-account-loading');
    frame.style.height = '1px';
    frame.src = new URL('/account-dialog?mode=' + 'login', origin).href;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    timer = setTimeout(function(){
      if (!dialog.open || dialog.classList.contains('ae-account-ready')) return;
      dialog.classList.remove('ae-account-loading');
      fallback.hidden = false;
      fallback.querySelector('a').focus({preventScroll:true});
    },7000);
  }
  dialog.addEventListener('click',function(event) {
    if (event.target === dialog) {
      var box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close',function(){
    clearTimeout(timer);
    clearTimeout(settleTimer);
    dialog.classList.remove('ae-account-ready','ae-account-loading');
    measuredHeight = 0;
    frame.removeAttribute('src');
    fallback.hidden = true;
    document.body.style.overflow = previousOverflow;
    if (previousFocus && previousFocus.focus) previousFocus.focus({preventScroll:true});
  });
  window.addEventListener('message',function(event){
    if (!dialog.open || event.origin !== origin || event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'accom-account-close') dialog.close();
    if (event.data.type === 'accom-account-height' && typeof event.data.height === 'number' && Number.isFinite(event.data.height)) {
      measuredHeight = Math.min(1400,Math.max(120,Math.ceil(event.data.height)));
      if (dialog.classList.contains('ae-account-ready')) {
        frame.style.height = measuredHeight + 'px';
      } else {
        // Fonts and the initial React layout can report successive measurements.
        // Keep the backdrop visible but reveal the card only after sizing settles.
        clearTimeout(settleTimer);
        settleTimer = setTimeout(revealFrame,90);
      }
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
