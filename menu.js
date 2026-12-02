const games = window.LSITE_GAMES;
const byId = Object.fromEntries(games.map((game) => [game.id, game]));
const featuredGames = window.LSITE_FEATURED.map((id) => byId[id]).filter(Boolean);
const coverOf = (game) => game.cover || `images/games/${game.art}.webp`;

const carousel = document.querySelector('#featured-carousel');
const track = document.querySelector('#featured-track');
const dots = document.querySelector('#carousel-dots');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const slideCount = document.querySelector('#slide-count');
const grid = document.querySelector('#game-grid');
const filters = document.querySelector('#filters');
const search = document.querySelector('#search');
const count = document.querySelector('#game-count');
const empty = document.querySelector('#empty');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function playIcon() { const icon = el('span', 'play-icon'); icon.setAttribute('aria-hidden', 'true'); return icon; }

// ---------- featured slides ----------
const slides = featuredGames.map((game, index) => {
  const slide = el('div', 'featured-card');
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${index + 1} of ${featuredGames.length}: ${game.title}`);
  const bg = el('img', 'featured-bg'); bg.src = coverOf(game); bg.alt = ''; bg.decoding = 'async'; if (index) bg.loading = 'lazy';
  const copy = el('div', 'featured-copy');
  copy.append(el('span', 'featured-genre', game.genre), el('h2', 'featured-title', game.title), el('p', 'featured-description', game.description));
  const play = el('a', 'featured-play'); play.href = window.lsiteHref(game); play.append(playIcon(), 'Play');
  copy.append(play);
  const art = el('div', 'featured-art'); const img = el('img'); img.src = coverOf(game); img.alt = ''; img.decoding = 'async'; if (index) img.loading = 'lazy'; art.append(img);
  slide.append(bg, copy, art);
  return slide;
});
const playControls = slides.map((slide) => slide.querySelector('.featured-play'));
const indicators = featuredGames.map((game, index) => {
  const dot = el('button', 'carousel-dot');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Show ${game.title}`);
  dot.setAttribute('aria-controls', track.id);
  dot.addEventListener('click', () => goToSlide(index));
  return dot;
});
track.append(...slides);
dots.append(...indicators);

let activeIndex = 0;
let requestedIndex = null;
let scrollTimer;

function updateControls(index) {
  if (playControls[activeIndex] === document.activeElement && index !== activeIndex) track.focus({ preventScroll: true });
  activeIndex = index;
  previous.setAttribute('aria-disabled', String(index === 0));
  next.setAttribute('aria-disabled', String(index === slides.length - 1));
  slideCount.textContent = `${index + 1} / ${slides.length}`;
  indicators.forEach((dot, position) => {
    const on = index === position;
    dot.setAttribute('aria-current', String(on));
    slides[position].setAttribute('aria-hidden', String(!on));
    playControls[position].tabIndex = on ? 0 : -1;
  });
}
function goToSlide(index) {
  const target = Math.max(0, Math.min(index, slides.length - 1));
  requestedIndex = target;
  track.scrollTo({ left: slides[target].offsetLeft });
}
function step(direction) { goToSlide((requestedIndex ?? activeIndex) + direction); }

track.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const nearest = Math.round(track.scrollLeft / track.clientWidth);
    requestedIndex = null;
    if (nearest !== activeIndex) updateControls(Math.max(0, Math.min(nearest, slides.length - 1)));
  }, 80);
}, { passive: true });
previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
track.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  step(event.key === 'ArrowLeft' ? -1 : 1);
});
updateControls(0);

// The slides move on their own every 6 seconds until you touch the carousel.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (slides.length > 1 && !reducedMotion.matches) {
  slideCount.setAttribute('aria-live', 'off');
  const timer = setInterval(() => {
    if (document.hidden || carousel.matches(':hover') || document.documentElement.classList.contains('saver')) return;
    goToSlide(((requestedIndex ?? activeIndex) + 1) % slides.length);
  }, 6000);
  const stop = () => { clearInterval(timer); slideCount.setAttribute('aria-live', 'polite'); };
  for (const type of ['touchstart', 'pointerdown', 'keydown']) carousel.addEventListener(type, stop, { once: true, passive: true });
}

// ---------- library ----------
function card(game) {
  const link = el('a', 'game-card');
  link.href = window.lsiteHref(game);
  link.setAttribute('aria-label', `Play ${game.title}`);
  link.title = game.description;
  const cover = el('span', 'cover');
  const img = el('img'); img.src = coverOf(game); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
  const badge = el('span', 'play-badge'); badge.setAttribute('aria-hidden', 'true'); badge.append(playIcon());
  cover.append(img, badge);
  const body = el('span', 'card-body');
  body.append(el('span', 'card-title', game.title), el('span', 'card-genre', game.genre));
  link.append(cover, body);
  link.dataset.genre = game.genre;
  link.dataset.name = game.title.toLowerCase();
  return link;
}
const cards = games.map(card);
const suggest = el('a', 'game-card suggest');
suggest.href = document.querySelector('#suggestions-link').href;
suggest.rel = 'noreferrer';
suggest.append(el('span', 'plus', '+'), el('b', null, 'Suggest a game'), el('span', null, 'Tell us what to add next'));
grid.append(...cards, suggest);

const genres = ['All', ...new Set(games.map((game) => game.genre))];
let genre = 'All';
const chips = genres.map((name) => {
  const chip = el('button', 'chip', name);
  chip.type = 'button';
  chip.setAttribute('aria-pressed', String(name === genre));
  chip.addEventListener('click', () => { genre = name; chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip))); applyFilter(); });
  return chip;
});
filters.append(...chips);

function applyFilter() {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  cards.forEach((c) => {
    const ok = (genre === 'All' || c.dataset.genre === genre) && (!q || c.dataset.name.includes(q));
    c.hidden = !ok; if (ok) shown++;
  });
  suggest.hidden = !!q;
  let i = 0;
  [...cards, suggest].forEach((c) => { if (c.hidden) return; c.classList.remove('in'); void c.offsetWidth; c.style.setProperty('--i', Math.min(i++, 14)); c.classList.add('in'); });
  empty.hidden = shown > 0;
  count.textContent = shown === games.length ? `${games.length} games` : `${shown} of ${games.length}`;
}
let typing; search.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(applyFilter, 120); });
applyFilter();

// ---------- first visit: point at the About page once ----------
const aboutTip = document.querySelector('#about-tip');
try {
  const seenKey = 'lsite-plus:about-tip-seen';
  if (localStorage.getItem(seenKey) === null) {
    localStorage.setItem(seenKey, 'true');
    aboutTip.hidden = false;
    setTimeout(() => { aboutTip.hidden = true; }, 8000);
  }
} catch {
  // Keep the tip hidden when the browser can't remember it was shown.
}

// "Other links" on the home page comes from links.js, so Leo only edits one list
document.addEventListener('DOMContentLoaded', function () {
  var ul = document.querySelector('.mirror-list'), list = window.LSITE_LINKS;
  if (!ul || !list || !list.length) return;
  ul.textContent = '';
  list.filter(function (l) { return l && l.url && l.home !== false; }).forEach(function (l) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = l.url; a.textContent = l.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    li.appendChild(a); ul.appendChild(li);
  });
});
