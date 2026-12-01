// Hide tab + panic key, on every lsite plus page.
//   Hide tab: the browser tab says "Google Docs" with a plain doc icon. Remembered until you turn it off.
//   Panic key: press Esc twice quickly to jump straight to Google Classroom.
(function () {
  var KEY = 'lsite-plus:cloak';
  var PANIC_URL = 'https://classroom.google.com/';
  var DOC_ICON = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 64"><path d="M4 0h28l16 16v44a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#4285f4"/><path d="M32 0l16 16H36a4 4 0 0 1-4-4z" fill="#a1c2fa"/><path d="M11 30h26M11 38h26M11 46h18" stroke="#fff" stroke-width="4"/></svg>');
  var realTitle = document.title, realIcon = null;

  function on() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function iconLink() {
    var l = document.querySelector('link[rel~="icon"]');
    if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
    if (realIcon === null) realIcon = l.getAttribute('href') || '';
    return l;
  }
  function apply() {
    var l = iconLink();
    if (on()) { document.title = 'Google Docs'; l.type = 'image/svg+xml'; l.href = DOC_ICON; }
    else { document.title = realTitle; if (realIcon) l.href = realIcon; else l.removeAttribute('href'); }
    var b = document.getElementById('cloak-btn');
    if (b) { b.setAttribute('aria-pressed', String(on())); b.querySelector('span').textContent = on() ? 'Tab hidden' : 'Hide tab'; }
  }
  // Pages change their own title (the game player sets the game's name), so keep the disguise on top.
  new MutationObserver(function () { if (on() && document.title !== 'Google Docs') { realTitle = document.title; document.title = 'Google Docs'; } else if (!on() && document.title !== 'Google Docs') { realTitle = document.title; } })
    .observe(document.querySelector('title') || document.head, { childList: true, characterData: true, subtree: true });

  function toggle() {
    var next = !on();
    try { localStorage.setItem(KEY, next ? '1' : '0'); } catch (e) {}
    apply();
    note(next ? 'Your tab now looks like Google Docs. Press Esc twice to jump to Google Classroom.' : 'Tab back to normal.');
  }
  function note(text) {
    var n = document.createElement('div');
    n.setAttribute('role', 'status');
    n.textContent = text;
    n.style.cssText = 'position:fixed;left:50%;bottom:24px;z-index:9999;transform:translateX(-50%);max-width:calc(100% - 32px);padding:12px 18px;border-radius:14px;background:#161618;border:1px solid #ff2d3f;color:#f5f5f6;font:600 14px Roboto,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.6);transition:opacity .4s,transform .4s;opacity:0';
    document.body.appendChild(n);
    requestAnimationFrame(function () { n.style.opacity = '1'; });
    setTimeout(function () { n.style.opacity = '0'; setTimeout(function () { n.remove(); }, 450); }, 3600);
  }

  // Panic key: Esc, Esc within 0.6 seconds. Works inside games on this site too.
  var lastEsc = 0;
  function onKey(e) {
    if (e.key !== 'Escape') return;
    var t = Date.now();
    if (t - lastEsc < 600) {
      try { if (window.Game && Game.WriteSave) Game.WriteSave(); } catch (er) {} // Cookie Clicker: save your cookies first
      try { window.onbeforeunload = null; if (window.top !== window) window.top.onbeforeunload = null; } catch (er) {} // no "leave this page?" box
      try { window.top.location.replace(PANIC_URL); } catch (er) { location.replace(PANIC_URL); }
    }
    lastEsc = t;
  }
  addEventListener('keydown', onKey, true);
  window.lsiteWatchFrame = function (frame) { // the game player calls this so Esc Esc works while you're in a game
    try { frame.contentWindow.addEventListener('keydown', onKey, true); } catch (e) {}
  };

  function addButton() {
    var nav = document.querySelector('.site-nav');
    if (!nav || document.getElementById('cloak-btn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'cloak-btn'; b.className = 'cloak-btn';
    b.title = 'Make this tab look like Google Docs. Esc twice jumps to Google Classroom.';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.3 6.3C4.3 7.6 2.8 9.6 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg><span>Hide tab</span>';
    b.addEventListener('click', toggle);
    nav.insertBefore(b, nav.querySelector('#suggestions-link'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { addButton(); apply(); }); else { addButton(); apply(); }
  apply();
})();
