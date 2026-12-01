// lsite plus settings, on every page: Hide tab (about:blank), tab disguise, panic key.
//   Hide tab: opens L Site inside an about:blank tab, so the address bar and history show nothing.
//   Tab disguise: the tab's name and icon look like a school site.
//   Panic key: jumps straight to a school page.
// Settings live in this browser (localStorage). The ⚙ Settings button opens the panel.
(function () {
  var KEY = 'lsite-plus:settings';
  var DEF = { disguise: 'none', panicKey: 'esc2', panicUrl: 'https://classroom.google.com/', autoBlank: false, leaveBehind: true, popups: true, motion: true, proxy: 'auto', saver: 'auto' };
  function icon(svg) { return 'data:image/svg+xml,' + encodeURIComponent(svg); }
  var DISGUISES = {
    none: { label: 'Off (show lsite plus)' },
    docs: { label: 'Google Docs', title: 'Google Docs', icon: icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 64"><path d="M4 0h28l16 16v44a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#4285f4"/><path d="M32 0l16 16H36a4 4 0 0 1-4-4z" fill="#a1c2fa"/><path d="M11 30h26M11 38h26M11 46h18" stroke="#fff" stroke-width="4"/></svg>') },
    classroom: { label: 'Google Classroom', title: 'Classes', icon: icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="10" width="56" height="44" rx="5" fill="#1e8e3e"/><rect x="10" y="16" width="44" height="32" rx="2" fill="#34a853"/><circle cx="32" cy="29" r="6" fill="#fff"/><path d="M20 46c2-7 7-10 12-10s10 3 12 10" fill="#fff"/></svg>') },
    drive: { label: 'Google Drive', title: 'My Drive - Google Drive', icon: icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56"><path d="M22 0h20l22 38H44z" fill="#fbbc04"/><path d="M22 0 0 38l10 18 22-38z" fill="#1a73e8"/><path d="M10 56h44l10-18H20z" fill="#34a853"/></svg>') },
    khan: { label: 'Khan Academy', title: 'Khan Academy', icon: icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 2 58 17v30L32 62 6 47V17z" fill="#14bf96"/><circle cx="32" cy="26" r="7" fill="#fff"/><path d="M18 40c4 8 24 8 28 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>') },
  };
  var PANIC_SITES = { 'https://classroom.google.com/': 'Google Classroom', 'https://docs.google.com/': 'Google Docs', 'https://www.google.com/': 'Google', 'https://www.khanacademy.org/': 'Khan Academy' };

  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); var o = {}; for (var k in DEF) o[k] = v[k] === undefined ? DEF[k] : v[k]; return o; } catch (e) { return Object.assign({}, DEF); } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  // the old Hide tab switch turns into the Google Docs disguise
  try { if (localStorage.getItem('lsite-plus:cloak') === '1' && !localStorage.getItem(KEY)) { var o0 = load(); o0.disguise = 'docs'; save(o0); } } catch (e) {}
  var S = load();
  // iPads and phones: Battery saver is on unless it's turned off in Settings
  var TOUCH = /iPad|iPhone|iPod|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || matchMedia('(hover: none) and (pointer: coarse)').matches;
  function saverOn() { return S.saver === 'on' || (S.saver !== 'off' && TOUCH); }
  var inBlank = false; try { inBlank = window.top !== window && window.top.document.documentElement.hasAttribute('data-lsite-blank'); } catch (e) {}

  // ---------- tab disguise ----------
  var realTitle = document.title, realIcon = null;
  function iconLink(doc) {
    doc = doc || document; var l = doc.querySelector('link[rel~="icon"]');
    if (!l) { l = doc.createElement('link'); l.rel = 'icon'; doc.head.appendChild(l); }
    if (doc === document && realIcon === null) realIcon = l.getAttribute('href') || '';
    return l;
  }
  function applyDisguise() {
    var d = DISGUISES[S.disguise] || DISGUISES.none, l = iconLink();
    if (d.title) { document.title = d.title; l.type = 'image/svg+xml'; l.href = d.icon; }
    else { document.title = realTitle; if (realIcon) l.href = realIcon; else l.removeAttribute('href'); }
    if (inBlank) { try { var bd = d.title ? d : DISGUISES.docs, td = window.top.document, tl = iconLink(td); td.title = bd.title; tl.href = bd.icon; } catch (e) {} } // a hidden tab always wears a disguise
    document.documentElement.classList.toggle('no-motion', !S.motion);
    document.documentElement.classList.toggle('saver', saverOn());
  }
  new MutationObserver(function () {
    var d = DISGUISES[S.disguise] || DISGUISES.none;
    if (d.title && document.title !== d.title) { realTitle = document.title; document.title = d.title; }
    else if (!d.title) realTitle = document.title;
    if (inBlank) { try { window.top.document.title = (d.title ? d : DISGUISES.docs).title; } catch (e) {} }
  }).observe(document.querySelector('title') || document.head, { childList: true, characterData: true, subtree: true });

  // ---------- Hide tab: about:blank ----------
  function siteRoot() { var s = document.querySelector('script[src$="cloak.js"]'); return s ? new URL('.', s.src).href : new URL('.', location.href).href; }
  function openBlank() {
    var w = window.open('about:blank', '_blank');
    if (!w) { note('Your browser blocked the new tab. Allow pop-ups for this site, then try again.'); return false; }
    var d = DISGUISES[S.disguise] && DISGUISES[S.disguise].title ? DISGUISES[S.disguise] : DISGUISES.docs;
    var doc = w.document;
    doc.open();
    doc.write('<!doctype html><html data-lsite-blank><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + d.title + '</title><link rel="icon" href="' + d.icon + '"><style>html,body{margin:0;height:100%;background:#0a0a0b;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style></head><body></body></html>');
    doc.close();
    var f = doc.createElement('iframe');
    f.src = location.href.split('#')[0];
    f.allow = 'autoplay; fullscreen; gamepad; clipboard-write; camera; microphone';
    f.setAttribute('allowfullscreen', '');
    doc.body.appendChild(f);
    if (S.leaveBehind) setTimeout(function () { location.replace(S.panicUrl || DEF.panicUrl); }, 250); // this tab turns into the school page
    return true;
  }

  // ---------- panic key ----------
  var lastEsc = 0;
  function panic() {
    try { if (window.Game && Game.WriteSave) Game.WriteSave(); } catch (e) {} // Cookie Clicker: save first
    try { window.onbeforeunload = null; if (window.top !== window) window.top.onbeforeunload = null; } catch (e) {}
    var url = S.panicUrl || DEF.panicUrl;
    try { window.top.location.replace(url); } catch (e) { location.replace(url); }
  }
  function onKey(e) {
    if (S.panicKey === 'off') return;
    var t = e.target && e.target.tagName;
    if (S.panicKey === 'backtick') { if (e.key === '`' && !/INPUT|TEXTAREA/.test(t || '')) { e.preventDefault(); panic(); } return; }
    if (e.key !== 'Escape') return;
    var now = Date.now(); if (now - lastEsc < 600) panic(); lastEsc = now;
  }
  addEventListener('keydown', onKey, true);
  // On an iPad there's usually no Esc key: tap the screen with three fingers at once instead
  function onTouch(e) { if (S.panicKey !== 'off' && e.touches && e.touches.length >= 3) panic(); }
  addEventListener('touchstart', onTouch, { capture: true, passive: true });
  window.lsiteWatchFrame = function (frame) { try { frame.contentWindow.addEventListener('keydown', onKey, true); frame.contentWindow.addEventListener('touchstart', onTouch, { capture: true, passive: true }); } catch (e) {} };

  // ---------- install as an app ----------
  var installEvt = null;
  var installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
  addEventListener('appinstalled', function () { installed = true; installEvt = null; note('lsite plus is installed. Look for its icon on your home screen or app list.'); });
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    addEventListener('load', function () { try { navigator.serviceWorker.register(new URL('sw.js', siteRoot()).href, { scope: siteRoot() }).catch(function () {}); } catch (e) {} });
  }
  function installHelp() {
    var ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'On iPhone or iPad: tap the Share button, then “Add to Home Screen”.';
    if (/CrOS/.test(ua)) return 'On a Chromebook: open the ⋮ menu, then “Cast, save, and share” → “Install page as app”.';
    if (/Android/.test(ua)) return 'On Android: open the ⋮ menu, then “Add to Home screen” or “Install app”.';
    return 'In Chrome or Edge: click the install icon at the right end of the address bar, or open the ⋮ menu → “Cast, save, and share” → “Install page as app”.';
  }
  function install() {
    if (installed) { note('lsite plus is already installed.'); return; }
    if (installEvt) { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; }); return; }
    note(installHelp());
  }

  // ---------- small notes ----------
  function note(text) {
    var n = document.createElement('div'); n.setAttribute('role', 'status'); n.textContent = text;
    n.style.cssText = 'position:fixed;left:50%;bottom:24px;z-index:10001;transform:translateX(-50%);max-width:calc(100% - 32px);padding:12px 18px;border-radius:14px;background:#161618;border:1px solid #ff2d3f;color:#f5f5f6;font:600 14px Roboto,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.6);transition:opacity .4s;opacity:0';
    document.body.appendChild(n); requestAnimationFrame(function () { n.style.opacity = '1'; });
    setTimeout(function () { n.style.opacity = '0'; setTimeout(function () { n.remove(); }, 450); }, 3800);
  }

  // ---------- settings panel ----------
  var css = document.createElement('style');
  css.textContent =
    '.no-motion *,.no-motion *::before,.no-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}' +
    '.cloak-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid #2a2a2e;background:transparent;color:#9a9aa2;font:650 14px Roboto,system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:color .2s,border-color .2s,background-color .2s}' +
    '.cloak-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '.cloak-btn:hover{color:#f5f5f6;border-color:#45454b}.cloak-btn.icon{padding:8px 10px}' +
    '@media (max-width:640px){.cloak-btn span{display:none}.cloak-btn{padding:8px 10px}}' +
    '.lset{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.6);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .25s}' +
    '.lset.in{opacity:1}.lset .box{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:22px;background:#111113;border:1px solid #2a2a2e;box-shadow:0 30px 80px rgba(0,0,0,.6);color:#f5f5f6;font-family:Roboto,system-ui,sans-serif;transform:translateY(14px) scale(.98);transition:transform .35s cubic-bezier(.2,.8,.2,1)}' +
    '.lset.in .box{transform:none}' +
    '.lset .hd{position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:18px 20px 14px;background:#111113;border-bottom:1px solid #222226}.lset h2{margin:0;flex:1;font-size:22px;font-weight:900;letter-spacing:-.03em}' +
    '.lset .x{width:36px;height:36px;border-radius:50%;border:1px solid #2a2a2e;background:#18181b;color:#f5f5f6;font-size:20px;cursor:pointer}' +
    '.lset .sec{padding:16px 20px;border-bottom:1px solid #1d1d21}.lset .sec:last-child{border-bottom:0}' +
    '.lset h3{margin:0 0 4px;font-size:15px;font-weight:800}.lset p{margin:0 0 12px;color:#9a9aa2;font-size:13.5px;line-height:1.45}' +
    '.lset .big{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(180deg,#ff2d3f,#c8101f);color:#fff;font:800 16px Roboto,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(255,45,63,.3)}' +
    '.lset .big svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    '.lset .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}' +
    '.lset .opt{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid #2a2a2e;background:#18181b;color:#d9d9de;font:650 13.5px Roboto,system-ui,sans-serif;cursor:pointer;text-align:left}' +
    '.lset .opt img{width:18px;height:18px}.lset .opt[aria-pressed="true"]{border-color:#ff2d3f;background:rgba(255,45,63,.12);color:#fff}' +
    '.lset label.row{display:flex;align-items:center;gap:12px;padding:8px 0;font-size:14px;font-weight:600;cursor:pointer}.lset label.row span{flex:1}' +
    '.lset .sw{appearance:none;-webkit-appearance:none;flex:none;width:44px;height:26px;border-radius:999px;background:#2a2a2e;position:relative;cursor:pointer;transition:background .2s}' +
    '.lset .sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}.lset .sw:checked{background:#ff2d3f}.lset .sw:checked::after{transform:translateX(18px)}' +
    '.lset select,.lset input[type=text]{width:100%;padding:10px 12px;border-radius:12px;border:1px solid #2a2a2e;background:#18181b;color:#f5f5f6;font:600 14px Roboto,system-ui,sans-serif}' +
    '.lset .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lset .reset{background:none;border:0;color:#9a9aa2;text-decoration:underline;font:600 13px Roboto,system-ui,sans-serif;cursor:pointer;padding:0}' +
    '.lset .done{padding:4px 10px;border-radius:999px;background:rgba(75,211,123,.15);color:#4bd37b;font-size:12px;font-weight:700}';
  document.head.appendChild(css);

  function el(tag, attrs, kids) { var n = document.createElement(tag); for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); } (kids || []).forEach(function (c) { if (c) n.appendChild(c); }); return n; }
  var EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.3 6.3C4.3 7.6 2.8 9.6 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  var GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

  function set(k, v) { S[k] = v; save(S); applyDisguise(); }
  function openSettings() {
    if (document.querySelector('.lset')) return;
    var wrap = el('div', { class: 'lset', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' });
    var box = el('div', { class: 'box' }); wrap.appendChild(box);
    var x = el('button', { type: 'button', class: 'x', 'aria-label': 'Close', text: '×' });
    box.appendChild(el('div', { class: 'hd' }, [el('h2', { text: 'Settings' }), x]));

    // Hide tab
    var hide = el('div', { class: 'sec' });
    hide.appendChild(el('h3', { text: 'Hide tab (about:blank)' }));
    hide.appendChild(el('p', { text: inBlank ? 'You’re already in a hidden tab. Its address shows about:blank and it won’t show up in your history.' : 'Opens lsite plus in a new tab whose address says about:blank, so it won’t show in the address bar or your history.' }));
    if (!inBlank) {
      var go = el('button', { type: 'button', class: 'big', html: EYE + 'Open in about:blank' });
      go.addEventListener('click', function () { if (openBlank()) close(); });
      hide.appendChild(go);
      var lb = el('label', { class: 'row' }, [el('span', { text: 'Turn this tab into your panic page after' }), el('input', { type: 'checkbox', class: 'sw' })]);
      var lbi = lb.querySelector('input'); lbi.checked = !!S.leaveBehind; lbi.addEventListener('change', function () { set('leaveBehind', lbi.checked); });
      hide.appendChild(lb);
      var ab = el('label', { class: 'row' }, [el('span', { text: 'Always open in about:blank (on your first click)' }), el('input', { type: 'checkbox', class: 'sw' })]);
      var abi = ab.querySelector('input'); abi.checked = !!S.autoBlank; abi.addEventListener('change', function () { set('autoBlank', abi.checked); });
      hide.appendChild(ab);
    } else hide.appendChild(el('span', { class: 'done', text: 'Hidden' }));
    box.appendChild(hide);

    // Disguise
    var dis = el('div', { class: 'sec' });
    dis.appendChild(el('h3', { text: 'Tab disguise' }));
    dis.appendChild(el('p', { text: 'Changes the tab’s name and icon so it looks like a school site.' }));
    var opts = el('div', { class: 'opts' });
    Object.keys(DISGUISES).forEach(function (k) {
      var d = DISGUISES[k], b = el('button', { type: 'button', class: 'opt', 'aria-pressed': String(S.disguise === k) }, [d.icon ? el('img', { src: d.icon, alt: '' }) : null, el('span', { text: d.label })]);
      b.addEventListener('click', function () { set('disguise', k); [].forEach.call(opts.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); }); });
      opts.appendChild(b);
    });
    dis.appendChild(opts); box.appendChild(dis);

    // Panic
    var pan = el('div', { class: 'sec' });
    pan.appendChild(el('h3', { text: 'Panic key' }));
    pan.appendChild(el('p', { text: 'Jumps straight to a school page. Cookie Clicker saves first. On an iPad or phone, tap the screen with three fingers at once.' }));
    var keySel = el('select', { 'aria-label': 'Panic key' }); [['esc2', 'Esc twice'], ['backtick', '` key (above Tab)'], ['off', 'Off']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (S.panicKey === o[0]) op.selected = true; keySel.appendChild(op); });
    keySel.addEventListener('change', function () { set('panicKey', keySel.value); });
    var siteSel = el('select', { 'aria-label': 'Panic page' }); var known = false;
    Object.keys(PANIC_SITES).forEach(function (u) { var op = el('option', { value: u, text: PANIC_SITES[u] }); if (S.panicUrl === u) { op.selected = true; known = true; } siteSel.appendChild(op); });
    var custom = el('option', { value: 'custom', text: 'Other website…' }); siteSel.appendChild(custom);
    var urlIn = el('input', { type: 'text', placeholder: 'https://…', 'aria-label': 'Panic page address' }); urlIn.value = known ? '' : S.panicUrl; urlIn.hidden = known; if (!known) custom.selected = true;
    siteSel.addEventListener('change', function () { if (siteSel.value === 'custom') { urlIn.hidden = false; urlIn.focus(); } else { urlIn.hidden = true; set('panicUrl', siteSel.value); } });
    urlIn.addEventListener('change', function () { var v = urlIn.value.trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; if (v) set('panicUrl', v); });
    pan.appendChild(el('div', { class: 'two' }, [keySel, siteSel])); pan.appendChild(urlIn); box.appendChild(pan);

    // Install
    var ins = el('div', { class: 'sec' });
    ins.appendChild(el('h3', { text: 'Install as an app' }));
    ins.appendChild(el('p', { text: installed ? 'lsite plus is installed on this device.' : 'Puts lsite plus on your home screen or app list with its own icon, and it opens in its own window.' }));
    if (installed) ins.appendChild(el('span', { class: 'done', text: 'Installed' }));
    else if (inBlank) ins.appendChild(el('p', { text: 'Open lsite plus in a normal tab to install it.' }));
    else {
      var ib = el('button', { type: 'button', class: 'big', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Install lsite plus' });
      ib.addEventListener('click', install); ins.appendChild(ib);
      if (!installEvt) ins.appendChild(el('p', { text: installHelp(), style: 'margin:10px 0 0' }));
    }
    box.appendChild(ins);

    // Proxy server
    var prx = el('div', { class: 'sec' });
    prx.appendChild(el('h3', { text: 'Browse server' }));
    prx.appendChild(el('p', { text: 'Which ScrollHub proxy server opens websites on the Browse page. Auto uses the main server and switches to the backup if it’s blocked or slow.' }));
    var pSel = el('select', { 'aria-label': 'Browse server' });
    [['auto', 'Auto (recommended)'], ['petezah', 'ScrollHub main server only'], ['scrollhub', 'ScrollHub backup server only']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (S.proxy === o[0]) op.selected = true; pSel.appendChild(op); });
    pSel.addEventListener('change', function () { set('proxy', pSel.value); });
    prx.appendChild(pSel); box.appendChild(prx);

    // Battery saver
    var sav = el('div', { class: 'sec' });
    sav.appendChild(el('h3', { text: 'Battery saver' }));
    sav.appendChild(el('p', { text: 'Games run at up to 60 frames a second and a slightly lower sharpness, and the site skips its heavier effects. It makes a big difference on iPads.' }));
    var sSel = el('select', { 'aria-label': 'Battery saver' });
    [['auto', 'Auto (on for iPads and phones)'], ['on', 'Always on'], ['off', 'Off']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (S.saver === o[0]) op.selected = true; sSel.appendChild(op); });
    sSel.addEventListener('change', function () { set('saver', sSel.value); note('Battery saver ' + (saverOn() ? 'is on' : 'is off') + '. Games pick it up the next time they start.'); });
    sav.appendChild(sSel); box.appendChild(sav);

    // Other
    var oth = el('div', { class: 'sec' });
    oth.appendChild(el('h3', { text: 'Other' }));
    [['motion', 'Animations'], ['popups', 'Pop-up messages']].forEach(function (o) {
      var r = el('label', { class: 'row' }, [el('span', { text: o[1] }), el('input', { type: 'checkbox', class: 'sw' })]);
      var i = r.querySelector('input'); i.checked = !!S[o[0]]; i.addEventListener('change', function () { set(o[0], i.checked); }); oth.appendChild(r);
    });
    var rs = el('button', { type: 'button', class: 'reset', text: 'Reset all settings' });
    rs.addEventListener('click', function () { S = Object.assign({}, DEF); save(S); applyDisguise(); close(); note('Settings reset'); });
    oth.appendChild(rs); box.appendChild(oth);

    function close() { wrap.classList.remove('in'); document.removeEventListener('keydown', esc, true); setTimeout(function () { wrap.remove(); }, 260); }
    function esc(e) { if (e.key === 'Escape') { close(); } }
    x.addEventListener('click', close); wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(wrap); requestAnimationFrame(function () { wrap.classList.add('in'); x.focus(); });
  }
  window.lsiteSettings = { get: function () { return Object.assign({}, S); }, open: openSettings, install: install, saverOn: saverOn };

  function addButtons() {
    var nav = document.querySelector('.site-nav');
    if (!nav || document.getElementById('cloak-btn')) return;
    var anchor = nav.querySelector('#suggestions-link');
    var hideBtn = el('button', { type: 'button', id: 'cloak-btn', class: 'cloak-btn', title: 'Open lsite plus in an about:blank tab', html: EYE + '<span>' + (inBlank ? 'Tab hidden' : 'Hide tab') + '</span>' });
    hideBtn.addEventListener('click', function () { if (inBlank) note('This tab is already hidden: its address shows about:blank.'); else openBlank(); });
    var gear = el('button', { type: 'button', id: 'settings-btn', class: 'cloak-btn icon', 'aria-label': 'Settings', title: 'Settings', html: GEAR });
    gear.addEventListener('click', openSettings);
    nav.insertBefore(hideBtn, anchor); nav.insertBefore(gear, anchor);
  }
  // "Always open in about:blank": browsers only allow a new tab after a click, so it happens on the first click
  if (S.autoBlank && !inBlank && window.top === window) {
    var once = function (e) { removeEventListener('pointerdown', once, true); if (e.target && e.target.closest && e.target.closest('.lset')) return; openBlank(); };
    addEventListener('pointerdown', once, true);
  }
  function ready() { addButtons(); applyDisguise(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  applyDisguise();
})();
