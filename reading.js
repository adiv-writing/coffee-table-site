function applyReadingContext() {
  const {state, matches, compare, url} = libraryContext;
  const catalog = document.querySelector('#reading-catalog');
  const sequence = JSON.parse(catalog.textContent).filter(p => matches(p, state)).sort(compare(state));
  const index = sequence.findIndex(p => p.url === catalog.dataset.current);
  // A stale shared filter must never strand readers on an invalid position.
  if (index < 0) return;
  for (const link of document.querySelectorAll('.reading-back, .site-nav a[href="poetry.html"]')) {
    link.href = url('poetry.html', state);
  }
  document.querySelector('#poem-position').textContent = (index + 1) + '/' + sequence.length;
  for (const [id, poem] of [['previous-poem', sequence[index - 1]], ['next-poem', sequence[index + 1]]]) {
    const link = document.getElementById(id);
    if (poem) {
      link.href = url(poem.url, state);
      link.removeAttribute('aria-disabled');
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    }
  }
}
if (typeof libraryContext !== 'undefined') applyReadingContext();

// The text and first photo work without JavaScript. Enhance only the gallery.
const gallery = document.querySelector('#reading-gallery');
const photos = [...gallery.querySelectorAll('img')];
if (photos.length) {
  const loader = document.querySelector('#ink-loader');
  const retry = document.querySelector('#ink-retry');
  const caption = document.querySelector('#reading-caption');
  const dots = document.querySelector('#reading-dots');
  const previous = document.querySelector('#reading-prev');
  const next = document.querySelector('#reading-next');
  let index = 0;
  let timer;

  function showImage(position) {
    const photo = photos[position];
    photos[index].hidden = true;
    photos[index].removeAttribute('id');
    index = position;
    photo.id = 'reading-photo';
    photo.hidden = false;
    caption.textContent = photo.dataset.caption;
    caption.hidden = !caption.textContent;
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    clearTimeout(timer);
    loader.hidden = true;
    retry.hidden = true;
    observer.disconnect();
    observer.observe(photo);
  }

  // Start the retry timeout only when the lazy image approaches the viewport.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const photo = entry.target;
      if (!entry.isIntersecting || photo !== photos[index]) continue;
      observer.unobserve(photo);
      if (photo.complete && photo.naturalWidth) continue;
      photo.loading = 'eager';
      loader.hidden = false;
      timer = setTimeout(() => { retry.hidden = false; }, 10000);
      photo.ready ??= window.loadImageWithRetry(photo);
      photo.ready.then(() => {
        if (photo !== photos[index]) return;
        clearTimeout(timer);
        loader.hidden = true;
      });
    }
  }, { rootMargin: '300px' });

  photos.forEach((photo, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.disabled = photos.length === 1;
    dot.setAttribute('aria-label', 'Show photograph ' + (i + 1) + ': ' + photo.alt);
    dot.addEventListener('click', () => showImage(i));
    dots.append(dot);
  });
  dots.hidden = false;
  if (photos.length > 1) {
    previous.disabled = next.disabled = false;
    previous.onclick = () => showImage((index + photos.length - 1) % photos.length);
    next.onclick = () => showImage((index + 1) % photos.length);
  }
  showImage(0);
}
