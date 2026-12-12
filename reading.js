const readingStatus = document.querySelector('#reading-status');
const requestedPoem = new URLSearchParams(location.search).get('poem');

function showGallery(poem) {
  if (!poem.images.length) return;

  const gallery = document.querySelector('#reading-gallery');
  const photo = document.querySelector('#reading-photo');
  const caption = document.querySelector('#reading-caption');
  const count = document.querySelector('#reading-count');
  let index = 0;

  function showImage() {
    const image = poem.images[index];
    photo.src = new URL(image.src, poem.imageBase).href;
    photo.alt = image.alt;
    caption.textContent = image.caption ?? '';
    caption.hidden = !image.caption;
    count.textContent = `${index + 1} of ${poem.images.length}`;
  }

  if (poem.images.length > 1) {
    const previous = document.querySelector('#reading-prev');
    const next = document.querySelector('#reading-next');
    previous.disabled = false;
    next.disabled = false;
    count.hidden = false;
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
    try {
      const response = await fetch(new URL(filename, base));
      if (response.ok) {
        const text = await response.text();
        if (text.trim()) return text;
      }
    } catch {
      // Each section can fall back to its inline content.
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

function showUnavailable() {
  readingStatus.textContent = 'This poem is unavailable. You can return to the library to browse other poems.';
}

if (requestedPoem && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedPoem)) {
  const source = document.createElement('script');
  source.src = `poems/${requestedPoem}/poem.js`;
  source.addEventListener('load', () => {
    const poem = poemCatalog.find(entry => entry.slug === requestedPoem);
    if (poem?.status === 'Published') showReadingPage(poem);
    else showUnavailable();
  });
  source.addEventListener('error', showUnavailable);
  document.head.append(source);
} else {
  showUnavailable();
}
