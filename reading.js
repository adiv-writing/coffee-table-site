const readingStatus = document.querySelector('#reading-status');
const requestedPoem = new URLSearchParams(location.search).get('poem');

function showGallery(poem) {
  if (!poem.images.length) return;

  const gallery = document.querySelector('#reading-gallery');
  const photo = document.querySelector('#reading-photo');
  const caption = document.querySelector('#reading-caption');
  const dots = document.querySelector('#reading-dots');
  let index = 0;

  function showImage() {
    const image = poem.images[index];
    photo.src = new URL(image.src, poem.imageBase).href;
    photo.alt = image.alt;
    caption.textContent = image.caption ?? '';
    caption.hidden = !image.caption;
    for (const [i, dot] of Array.from(dots.children).entries()) {
      dot.setAttribute('aria-current', String(i === index));
    }
  }

  poem.images.forEach((image, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.disabled = poem.images.length === 1;
    dot.setAttribute('aria-label', `Show photograph ${i + 1}: ${image.alt}`);
    dot.addEventListener('click', () => {
      index = i;
      showImage();
    });
    dots.append(dot);
  });
  dots.hidden = false;

  if (poem.images.length > 1) {
    const previous = document.querySelector('#reading-prev');
    const next = document.querySelector('#reading-next');
    previous.disabled = false;
    next.disabled = false;
    previous.addEventListener('click', () => {
      index = (index - 1 + poem.images.length) % poem.images.length;
      showImage();
    });
    next.addEventListener('click', () => {
      index = (index + 1) % poem.images.length;
      showImage();
    });
  }

  showImage();
  gallery.hidden = false;
}

async function readTextFile(filename, base) {
  if (filename && location.protocol !== 'file:') {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(new URL(filename, base), { signal: controller.signal });
      if (response.ok) {
        const text = await response.text();
        if (text.trim()) return text;
      }
    } catch {
      // Each section can fall back to its inline content.
    } finally {
      clearTimeout(timeout);
    }
  }
  return '';
}

async function showReadingPage(poem) {
  document.title = `${poem.title} | Coffee Table`;
  document.querySelector('#reading-title').textContent = poem.title;
  const date = document.querySelector('#reading-date');
  date.dateTime = poem.publicationDate;
  date.textContent = formatPublicationDate(poem.publicationDate);
  const magazine = document.querySelector('#reading-magazine');
  magazine.textContent = poem.magazine;

  const text = document.querySelector('#reading-text');
  const [textFile, overviewFile] = await Promise.all([
    readTextFile(poem.textFile, poem.imageBase),
    readTextFile(poem.overviewFile, poem.imageBase)
  ]);
  const poemText = textFile || poem.poem.join('\n');
  if (poem.textFile && !poemText && location.protocol !== 'file:') {
    readingStatus.textContent = 'The poem text could not load. Please refresh to try again.';
    return;
  }
  text.textContent = poemText;
  text.hidden = !poemText;
  const original = document.querySelector('#reading-original');
  if (poem.publicationUrl) {
    original.href = poem.publicationUrl;
    document.querySelector('#reading-original-magazine').textContent = poem.magazine;
    magazine.hidden = true;
    document.querySelector('#reading-original-item').hidden = false;
  }

  if (poem.artwork) {
    const artwork = document.querySelector('#reading-artwork');
    artwork.src = new URL(poem.artwork.src, poem.imageBase).href;
    artwork.alt = poem.artwork.alt;
    artwork.hidden = false;
  }
  document.querySelector('#reading-content').hidden = !poemText && !poem.artwork;

  const overview = document.querySelector('#reading-overview');
  const overviewParagraphs = overviewFile ? overviewFile.trim().split(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/) : poem.overview;
  for (const paragraph of overviewParagraphs) {
    const element = document.createElement('p');
    element.textContent = paragraph;
    overview.append(element);
  }
  const hasContext = overviewParagraphs.length > 0;
  document.querySelector('#reading-context').hidden = !hasContext;
  document.querySelector('#reading-behind-scenes').hidden = !hasContext && !poem.images.length;
  showGallery(poem);

  readingStatus.hidden = true;
  document.querySelector('#reading-entry').hidden = false;
}

function linkPoem(selector, poem) {
  if (!poem) return;
  const link = document.querySelector(selector);
  link.href = `poem.html?poem=${encodeURIComponent(poem.slug)}`;
  link.removeAttribute('aria-disabled');
}

const published = poemCatalog.filter(poem => poem.status === 'Published')
  .sort((a, b) => b.publicationDate.localeCompare(a.publicationDate));
const position = published.findIndex(poem => poem.slug === requestedPoem);
if (position >= 0) {
  document.querySelector('#poem-position').textContent = `${position + 1}/${published.length}`;
  linkPoem('#previous-poem', published[position - 1]);
  linkPoem('#next-poem', published[position + 1]);
  window.pageContentReady = showReadingPage(published[position]).catch(() => {
    readingStatus.textContent = 'The poem could not load. Please refresh to try again.';
  });
} else {
  readingStatus.textContent = 'This poem is unavailable. You can return to the library to browse other poems.';
}
