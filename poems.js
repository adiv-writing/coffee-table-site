const poemCatalog = [];

function registerPoem(poem) {
  const imageBase = new URL('.', document.currentScript.src);
  const slug = imageBase.pathname.split('/').at(-2);
  const images = [...poem.images].sort((first, second) => first.src.localeCompare(second.src, 'en', { numeric: true }));
  poemCatalog.push({ ...poem, imageBase, slug, images });
}

function formatPublicationDate(publicationDate, { compact = false } = {}) {
  const hasDay = publicationDate.length === 10;
  const isoDate = hasDay ? publicationDate : `${publicationDate}-01`;
  return new Intl.DateTimeFormat('en-US', {
    month: compact && publicationDate.slice(5, 7) !== '06' ? 'short' : 'long',
    year: 'numeric',
    day: hasDay && !compact ? 'numeric' : undefined,
    timeZone: 'UTC'
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
