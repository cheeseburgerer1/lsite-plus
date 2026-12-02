// Shows the messages from popups.js: one at a time, sliding down from the top.
(function () {
  try { if (JSON.parse(localStorage.getItem('lsite-plus:settings') || '{}').popups === false) return; } catch (e) {} // turned off in Settings
  var list = window.LSITE_POPUPS || [];
  var path = location.pathname.split('/').pop() || 'index.html';
  var page = path === 'index.html' || path === '' ? 'home' : path.replace('.html', '');
  var KEY = 'lsite-plus:popup:';

  function seen(p) { try { return localStorage.getItem(KEY + p.id); } catch (e) { return null; } }
  function remember(p) { try { localStorage.setItem(KEY + p.id, String(Date.now())); } catch (e) {} }
  function due(p) {
    var last = seen(p); if (!last) return true;
    if (p.show === 'always') return true;
    if (p.show === 'daily') return Date.now() - Number(last) > 20 * 3600 * 1000;
    return false; // 'once'
  }
  var queue = list.filter(function (p) {
    var where = [].concat(p.where || 'all');
    return p && p.id && (where.indexOf('all') >= 0 || where.indexOf(page) >= 0) && due(p);
  });
  if (!queue.length) return;

  var css = document.createElement('style');
  css.textContent =
    '.lpop{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));z-index:9998;width:min(460px,calc(100% - 24px));display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:#141416;border:1px solid #2f2f34;box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 0 1px rgba(255,45,63,.18);color:#f5f5f6;font-family:Roboto,system-ui,sans-serif;transform:translate(-50%,-140%);transition:transform .55s cubic-bezier(.2,1.2,.3,1)}' +
    '.lpop.in{transform:translate(-50%,0)}' +
    '.lpop img{flex:none;width:46px;height:46px;object-fit:contain}' +
    '.lpop .lp-t{flex:1;min-width:0;display:grid;gap:3px}' +
    '.lpop b{font-size:15px;font-weight:800;line-height:1.25}' +
    '.lpop span{font-size:13px;color:#a7a7af;line-height:1.35}' +
    '.lpop .lp-go{flex:none;padding:9px 14px;border-radius:999px;background:#ff2d3f;color:#fff;font-weight:800;font-size:13px;text-decoration:none;white-space:nowrap;transition:transform .2s}' +
    '.lpop .lp-go:hover{transform:translateY(-1px)}' +
    '.lpop .lp-x{flex:none;align-self:flex-start;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#a7a7af;font-size:18px;line-height:1;cursor:pointer}' +
    '.lpop .lp-x:hover{background:#26262a;color:#fff}' +
    '.lpop .lp-bar{position:absolute;left:14px;right:14px;bottom:0;height:2px;border-radius:2px;background:#ff2d3f;transform-origin:left;opacity:.7}' +
    '@media (max-width:560px){.lpop{display:grid;grid-template-columns:auto 1fr auto;align-items:center}.lpop img{grid-row:1}.lpop .lp-t{grid-column:2}.lpop .lp-x{grid-column:3;grid-row:1}.lpop .lp-go{grid-column:2/4;justify-self:start;margin-top:2px}.lpop:not(:has(img)) .lp-t,.lpop:not(:has(img)) .lp-go{grid-column:1/3}}' +
    '@media (prefers-reduced-motion:reduce){.lpop{transition:none}}';
  document.head.appendChild(css);

  function show(p, done) {
    var box = document.createElement('div');
    box.className = 'lpop'; box.setAttribute('role', 'status');
    if (p.image) { var im = document.createElement('img'); im.src = p.image; im.alt = ''; box.appendChild(im); }
    var t = document.createElement('div'); t.className = 'lp-t';
    var b = document.createElement('b'); b.textContent = p.title || ''; t.appendChild(b);
    if (p.text) { var s = document.createElement('span'); s.textContent = p.text; t.appendChild(s); }
    box.appendChild(t);
    if (p.link) {
      var a = document.createElement('a'); a.className = 'lp-go'; a.href = p.link; a.textContent = p.button || 'Open';
      if (/^https?:/.test(p.link)) { a.target = '_blank'; a.rel = 'noopener'; }
      a.addEventListener('click', function () { close(); });
      box.appendChild(a);
    }
    var x = document.createElement('button'); x.type = 'button'; x.className = 'lp-x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    box.appendChild(x);
    var stay = Number(p.stay == null ? 12 : p.stay), timer = 0;
    if (stay > 0) { var bar = document.createElement('i'); bar.className = 'lp-bar'; box.appendChild(bar); bar.animate && bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: stay * 1000, easing: 'linear', fill: 'forwards' }); }
    document.body.appendChild(box);
    remember(p);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('in'); }); });
    var closed = false;
    function close() { if (closed) return; closed = true; clearTimeout(timer); box.classList.remove('in'); setTimeout(function () { box.remove(); done(); }, 600); }
    x.addEventListener('click', close);
    if (stay > 0) { timer = setTimeout(close, stay * 1000); box.addEventListener('mouseenter', function () { clearTimeout(timer); }); }
  }
  function next() { var p = queue.shift(); if (!p) return; setTimeout(function () { show(p, function () { setTimeout(next, 800); }); }, Math.max(0, Number(p.delay || 0)) * 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', next); else next();
})();
