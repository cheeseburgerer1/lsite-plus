const playableGames = [
  {
    title: 'Cookie Clicker',
    description: 'Click to bake cookies, then spend them on upgrades that bake even more.',
    url: 'js/',
    artwork: 'cookie-clicker',
  },
  {
    title: 'PolyTrack Ranked',
    description: 'Race against the clock on winding tracks.',
    url: 'racing/',
    artwork: 'polytrack',
  },
  {
    title: 'Wordle+',
    description: 'Guess the word in six tries. Play daily, hourly, or unlimited puzzles.',
    url: 'wordle/',
    artwork: 'wordle-logo',
  },
];
const games = Array.from({ length: 18 }, (_, index) => ({
  title: 'Placeholder Game',
  description: 'Placeholder text',
  url: null,
  ...playableGames[index],
  slot: index + 1,
}));
const featuredGames = games.slice(0, 7);

const carousel = document.querySelector('#featured-carousel');
const track = document.querySelector('#featured-track');
const grid = document.querySelector('#game-grid');
const dots = document.querySelector('#carousel-dots');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const slideCount = document.querySelector('#slide-count');
const dialog = document.querySelector('#game-dialog');
const cardTemplate = document.querySelector('#card-template');
const featuredTemplate = document.querySelector('#featured-template');

function createGameControl(game) {
  const control = document.createElement(game.url ? 'a' : 'button');
  const label = game.action ? game.title : `Play ${game.title}${game.url ? '' : ` ${game.slot}`}`;
  control.setAttribute('aria-label', label);
  if (game.url) {
    control.href = game.url;
    if (game.external) control.rel = 'noreferrer';
  } else {
    control.type = 'button';
    control.addEventListener('click', () => dialog.showModal());
  }
  return control;
}

function addPreviewImage(preview, artwork) {
  if (!artwork) return;

  const image = document.createElement('img');
  image.className = 'preview-image';
  image.alt = '';
  image.decoding = 'async';
  image.addEventListener('load', () => {
    preview.dataset.artwork = artwork;
  }, { once: true });
  image.src = `images/arcade/${artwork}.png`;
  preview.append(image);
}

function createCard(game) {
  const card = createGameControl(game);
  card.className = 'game-card';
  card.append(cardTemplate.content.cloneNode(true));
  addPreviewImage(card.querySelector('.preview'), game.artwork);
  card.querySelector('.card-title').textContent = game.title;
  if (game.action) card.querySelector('.card-action').textContent = game.action;
  const description = card.querySelector('.card-description');
  description.textContent = game.description;
  description.id = `game-description-${game.slot}`;
  card.setAttribute('aria-describedby', description.id);
  return card;
}

const slides = featuredGames.map((game, index) => {
  const slide = featuredTemplate.content.firstElementChild.cloneNode(true);
  slide.setAttribute('aria-label', `${index + 1} of ${featuredGames.length}`);
  slide.querySelector('.featured-title').textContent = game.title;
  slide.querySelector('.featured-description').textContent = game.description;
  addPreviewImage(slide.querySelector('.featured-preview'), game.artwork);

  const play = createGameControl(game);
  play.className = 'featured-play';
  const icon = document.createElement('span');
  icon.className = 'play-icon';
  icon.setAttribute('aria-hidden', 'true');
  play.append(icon, 'Play');
  slide.querySelector('.featured-copy').append(play);
  return slide;
});
const playControls = slides.map((slide) => slide.querySelector('.featured-play'));
const indicators = featuredGames.map((game, index) => {
  const indicator = document.createElement('button');
  indicator.type = 'button';
  indicator.className = 'carousel-dot';
  indicator.setAttribute('aria-label', `Featured game ${index + 1}: ${game.title}`);
  indicator.setAttribute('aria-controls', track.id);
  indicator.addEventListener('click', () => goToSlide(index));
  return indicator;
});

track.append(...slides);
dots.append(...indicators);
const suggestionsCard = createCard({
  title: 'Suggestions',
  description: 'Suggest a game or share feedback.',
  url: document.querySelector('#suggestions-link').href,
  external: true,
  action: 'Open form',
  artwork: 'suggestions-logo',
  slot: 'suggestions',
});

const cards = games.map(createCard);
cards.splice(playableGames.length, 0, suggestionsCard);
grid.append(...cards);

let activeIndex = 0;
let requestedIndex = null;
let scrollTimer;
let wheelTimer;
let wheelDirection = 0;

function updateControls(index) {
  if (playControls[activeIndex] === document.activeElement && index !== activeIndex) {
    track.focus({ preventScroll: true });
  }
  activeIndex = index;
  previous.setAttribute('aria-disabled', String(index === 0));
  next.setAttribute('aria-disabled', String(index === slides.length - 1));
  const current = String(index + 1).padStart(2, '0');
  const total = String(slides.length).padStart(2, '0');
  slideCount.textContent = `${current} / ${total}`;
  indicators.forEach((indicator, position) => {
    indicator.setAttribute('aria-current', String(index === position));
    const isActive = index === position;
    slides[position].setAttribute('aria-hidden', String(!isActive));
    playControls[position].tabIndex = isActive ? 0 : -1;
  });
}

function goToSlide(index) {
  const target = Math.max(0, Math.min(index, slides.length - 1));
  const left = slides[target].offsetLeft;
  if (Math.abs(track.scrollLeft - left) < 1) {
    if (requestedIndex !== null) track.scrollTo({ left, behavior: 'instant' });
    requestedIndex = null;
    return;
  }
  requestedIndex = target;
  track.scrollTo({ left });
}

function step(direction) {
  goToSlide((requestedIndex ?? activeIndex) + direction);
}

track.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const nearest = slides.reduce((closest, slide, index) => {
      return Math.abs(slide.offsetLeft - track.scrollLeft) < Math.abs(slides[closest].offsetLeft - track.scrollLeft)
        ? index
        : closest;
    }, 0);
    requestedIndex = null;
    if (nearest !== activeIndex) updateControls(nearest);
  }, 80);
}, { passive: true });

previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
carousel.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) return;
  const index = requestedIndex ?? activeIndex;
  goToSlide((index + 1) % slides.length);
});

carousel.addEventListener('wheel', (event) => {
  if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

  const direction = Math.sign(event.deltaY);
  const destination = (requestedIndex ?? activeIndex) + direction;
  const sameGesture = direction === wheelDirection;
  if (!sameGesture && (destination < 0 || destination >= slides.length)) return;

  event.preventDefault();
  if (!sameGesture) step(direction);
  wheelDirection = direction;
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { wheelDirection = 0; }, 150);
}, { passive: false });

track.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  step(event.key === 'ArrowLeft' ? -1 : 1);
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

updateControls(0);

const rotatingSlides = featuredGames.flatMap((game, index) => game.url ? [index] : []);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (rotatingSlides.length > 1 && !reducedMotion.matches) {
  slideCount.setAttribute('aria-live', 'off');
  const rotationTimer = setInterval(() => {
    if (document.hidden) return;
    const currentSlide = rotatingSlides.indexOf(requestedIndex ?? activeIndex);
    const followingSlide = (currentSlide + 1) % rotatingSlides.length;
    goToSlide(rotatingSlides[followingSlide]);
  }, 5000);

  function stopRotation() {
    clearInterval(rotationTimer);
    slideCount.setAttribute('aria-live', 'polite');
  }

  for (const event of ['touchmove', 'click', 'wheel']) {
    carousel.addEventListener(event, stopRotation, { once: true, passive: true });
  }
  reducedMotion.addEventListener('change', stopRotation, { once: true });
}

const aboutTip = document.querySelector('#about-tip');

try {
  const seenKey = 'lsite-plus:about-tip-seen';
  if (localStorage.getItem(seenKey) === null) {
    localStorage.setItem(seenKey, 'true');
    aboutTip.hidden = false;
    window.addEventListener('pagehide', () => { aboutTip.hidden = true; }, { once: true });
  }
} catch {
  // Keep the prompt hidden when the browser cannot remember that it was shown.
}
