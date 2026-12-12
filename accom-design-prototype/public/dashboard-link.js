/* Student account entry: public page owns the dialog, AE owns all credentials. */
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
  var registerUrl = new URL('/register', origin).href;
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/account-dialog.css?v=20261212a';
  document.head.appendChild(css);
  var dialog = document.createElement('dialog');
  dialog.className = 'ae-account-dialog';
  dialog.setAttribute('aria-labelledby','ae-account-title');
  dialog.innerHTML = '<section class="ae-account-intro">' +
    '<header class="ae-account-top"><img src="/assets/accom-approved-logo.svg" alt="Accom by Emlen"><button type="button" class="ae-account-close" aria-label="Close account dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>' +
    '<h2 id="ae-account-title">Log in or sign up</h2><p class="ae-account-sub">Your accommodation and student journey, in one place.</p>' +
    '<div class="ae-account-actions"><button class="ae-account-pill ae-account-email" type="button" data-account-mode="login"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>Continue with email</button>' +
    '<button type="button" class="ae-account-pill ae-account-outline" data-account-mode="register">Create an account <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div>' +
    '<div class="ae-account-divider"><span>More ways to continue</span></div>' +
    '<div class="ae-account-providers" aria-label="Future sign-in options"><div><span class="ae-account-provider-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/></svg></span><span>Mobile number</span><small>Coming later</small></div><div><span class="ae-account-provider-icon ae-account-google" aria-hidden="true">G</span><span>Google</span><small>Coming later</small></div><div><span class="ae-account-provider-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 5.2c.8-1 1.2-2.1 1.1-3.2-1.1.1-2.4.7-3.2 1.6-.7.8-1.2 1.9-1.1 3 .9.1 2.3-.5 3.2-1.4ZM19.4 13.1c0-2.5 2-3.7 2.1-3.8-1.1-1.7-3-1.9-3.7-1.9-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.5 3.2 2.4 1.3-.1 1.8-.9 3.4-.9 1.5 0 2 .9 3.4.8 1.4 0 2.3-1.2 3.2-2.4 1-1.4 1.4-2.7 1.5-2.8-.1 0-2.9-1.1-2.9-4.1Z"/></svg></span><span>Apple</span><small>Coming later</small></div></div>' +
    '<p class="ae-account-legal">Your account is managed securely by Accom. <a href="/login.html" data-account-legal>Legal information</a></p></section>' +
    '<section class="ae-account-embed" hidden><iframe title="Secure Accom account form" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe><div class="ae-account-frame-footer"><button type="button" data-account-back>Other options</button><a data-account-fallback href="#">Open secure page</a></div></section>';
  document.body.appendChild(dialog);
  dialog.querySelector('[data-account-legal]').href = new URL('/legal',origin).href;
  var intro = dialog.querySelector('.ae-account-intro');
  var embed = dialog.querySelector('.ae-account-embed');
  var frame = embed.querySelector('iframe');
  var previousFocus = null;
  var previousOverflow = '';
  function showIntro() {
    frame.removeAttribute('src');
    embed.hidden = true;
    intro.hidden = false;
    dialog.classList.remove('ae-account-has-frame');
    dialog.setAttribute('aria-labelledby','ae-account-title');
    dialog.removeAttribute('aria-label');
  }
  function openDialog(event) {
    if (!dialog.showModal || (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey))) return;
    if (event) event.preventDefault();
    if (dialog.open) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    showIntro();
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.querySelector('.ae-account-close').focus({preventScroll:true});
  }
  function choose(mode) {
    var target = mode === 'register' ? registerUrl : loginUrl;
    if (window.location.origin !== 'https://skillsalazar.com') { window.location.assign(target); return; }
    intro.hidden = true;
    embed.hidden = false;
    dialog.classList.add('ae-account-has-frame');
    dialog.removeAttribute('aria-labelledby');
    dialog.setAttribute('aria-label','Secure Accom account');
    frame.style.height = (mode === 'register' ? 590 : 460) + 'px';
    embed.querySelector('[data-account-fallback]').href = target;
    frame.src = new URL('/account-dialog?mode=' + mode, origin).href;
    frame.focus();
  }
  dialog.addEventListener('click',function(event) {
    if (event.target.closest('.ae-account-close')) { dialog.close(); return; }
    var action = event.target.closest('[data-account-mode]');
    if (action) { choose(action.dataset.accountMode); return; }
    if (event.target.closest('[data-account-back]')) { showIntro(); dialog.querySelector('.ae-account-email').focus(); return; }
    if (event.target === dialog) {
      var box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close',function(){
    showIntro();
    document.body.style.overflow = previousOverflow;
    if (previousFocus && previousFocus.focus) previousFocus.focus({preventScroll:true});
  });
  window.addEventListener('message',function(event){
    if (!dialog.open || embed.hidden || event.origin !== origin || event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'accom-account-close') dialog.close();
    if (event.data.type === 'accom-account-height' && typeof event.data.height === 'number' && Number.isFinite(event.data.height)) frame.style.height = Math.min(800,Math.max(360,event.data.height)) + 'px';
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
  if (notice) notice.textContent = 'Continue to your secure Accom account. Sign in or create an account from the dialog.';
}());
