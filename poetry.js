const filters = document.querySelector('.poetry-filters');
const search = document.querySelector('#poem-search');
const publicationStatus = document.querySelector('#poem-status');
const theme = document.querySelector('#theme');
const year = document.querySelector('#publication-year');
const sortControl = document.querySelector('#poem-sort-control');
const sort = document.querySelector('#poem-sort');
const flipSort = document.querySelector('#flip-poem-sort');
const clearFilters = document.querySelector('#clear-poem-filters');
const list = document.querySelector('#poem-list');
const results = document.querySelector('#poem-results');
const library = document.querySelector('.poetry-library');
const layout = document.querySelector('.poetry-layout');
const compactLibrary = matchMedia('(max-width: 750px)');
const count = document.querySelector('#poem-count');
const detail = document.querySelector('#poem-detail');
const detailTitle = document.querySelector('#poem-detail-title');
const detailJournal = document.querySelector('#poem-journal');
const detailDate = document.querySelector('#poem-date');
const detailThemes = document.querySelector('#poem-themes');
const detailNote = document.querySelector('#poem-note');
const detailText = document.querySelector('#poem-text');
const readMore = document.querySelector('#poem-read-more');
const closeButton = document.querySelector('#close-poem');

const rowTemplate = document.querySelector('#poem-row-template');

const poems = poemCatalog.map(poem => {
  const item = rowTemplate.content.firstElementChild.cloneNode(true);
  const dateLabel = formatPublicationDate(poem.publicationDate);
  const time = item.querySelector('time');
  const status = item.querySelector('.poem-status');
  item.querySelector('.poem-title').textContent = poem.title;
  item.querySelector('cite').textContent = poem.magazine;
  time.dateTime = poem.publicationDate;
  time.textContent = formatPublicationDate(poem.publicationDate, { compact: true });
  status.textContent = poem.status;
  status.classList.toggle('upcoming', poem.status === 'Upcoming');
  return { ...poem, item, button: item.querySelector('button'), dateLabel };
});

let selectedPoem = null;
let orderedPoems = poems;
let sortDirection = 'ascending';

function closeDetail(restoreFocus = false) {
  if (!selectedPoem) return;
  selectedPoem.button.setAttribute('aria-expanded', 'false');
  if (restoreFocus) selectedPoem.button.focus({ preventScroll: true });
  selectedPoem = null;
  detail.hidden = true;
}

function alignDetail() {
  if (!selectedPoem || compactLibrary.matches) return;
  const offset = selectedPoem.button.getBoundingClientRect().top - results.getBoundingClientRect().top;
  detail.style.setProperty('--poem-detail-offset', `${offset}px`);
}

function openDetail(poem, { focus = true } = {}) {
  closeDetail();
  selectedPoem = poem;
  if (compactLibrary.matches) poem.item.append(detail);
  poem.button.setAttribute('aria-expanded', 'true');
  detailTitle.textContent = poem.title;
  detailJournal.textContent = poem.magazine;
  detailDate.dateTime = poem.publicationDate;
  detailDate.textContent = poem.dateLabel;
  detailThemes.replaceChildren(...poem.tags.map(label => {
    const tag = document.createElement('li');
    tag.textContent = label;
    return tag;
  }));
  detailThemes.hidden = poem.tags.length === 0;
  detailNote.querySelector('p').textContent = poem.authorNote;
  detailNote.hidden = !poem.authorNote;
  detailText.querySelector('p').textContent = poem.poem.join('\n');
  detailText.hidden = poem.poem.length === 0;
  const isPublished = poem.status === 'Published';
  readMore.hidden = !isPublished;
  if (isPublished) readMore.href = `poem.html?poem=${encodeURIComponent(poem.slug)}`;
  else readMore.removeAttribute('href');
  detail.hidden = false;
  alignDetail();
  if (focus && !compactLibrary.matches) detail.focus({ preventScroll: true });
}

function updateList() {
  const query = search.value.trim().toLowerCase();
  const status = compactLibrary.matches ? '' : publicationStatus.value;
  const tag = compactLibrary.matches ? '' : theme.value;
  const publicationYear = compactLibrary.matches ? '' : year.value;
  let firstMatch = null;
  let visible = 0;
  for (const poem of orderedPoems) {
    const matches = (!status || poem.status === status)
      && (!tag || poem.tags.includes(tag))
      && (!publicationYear || poem.publicationDate.startsWith(publicationYear))
      && (poem.title.toLowerCase().includes(query) || poem.magazine.toLowerCase().includes(query));
    poem.item.hidden = !matches;
    if (matches) {
      firstMatch ??= poem;
      visible += 1;
    }
  }

  sortControl.hidden = visible === 0;
  count.textContent = visible === 0 ? 'No poems match your filters.' : `${visible} ${visible === 1 ? 'poem' : 'poems'}`;
  if (compactLibrary.matches) {
    if (selectedPoem?.item.hidden) closeDetail();
    return;
  }
  if (!firstMatch) closeDetail();
  else if (selectedPoem !== firstMatch) openDetail(firstMatch, { focus: false });
  else alignDetail();
}

function updateOrder() {
  const sortKey = sort.value;
  const descending = sortDirection === 'descending';
  const direction = descending ? -1 : 1;
  const nextDirection = descending ? 'ascending' : 'descending';
  flipSort.dataset.direction = sortDirection;
  flipSort.setAttribute('aria-label', `Switch to ${nextDirection} sort`);
  orderedPoems = [...poems].sort((first, second) => {
    const dateComparison = first.publicationDate.localeCompare(second.publicationDate);
    if (sortKey === 'date') return direction * dateComparison;
    return direction * first[sortKey].localeCompare(second[sortKey]) || -dateComparison;
  });
  list.append(...orderedPoems.map(poem => poem.item));
  updateList();
}

for (const poem of poems) {
  poem.button.addEventListener('click', () => {
    if (compactLibrary.matches && selectedPoem === poem) closeDetail();
    else openDetail(poem);
  });
}

const availableThemes = [...new Set(poems.flatMap(poem => poem.tags))].sort();
for (const label of availableThemes) theme.add(new Option(label));
theme.closest('label').hidden = availableThemes.length === 0;
const availableYears = [...new Set(poems.map(poem => poem.publicationDate.slice(0, 4)))].sort().reverse();
for (const publicationYear of availableYears) year.add(new Option(publicationYear));
filters.hidden = false;
updateOrder();
const resultsObserver = new ResizeObserver(alignDetail);
resultsObserver.observe(list);
resultsObserver.observe(sortControl.parentElement);
filters.addEventListener('change', updateList);
compactLibrary.addEventListener('change', () => {
  closeDetail();
  layout.append(detail);
  updateList();
});
function keepLibraryScrollRange() {
  // Keep enough room to preserve the scroll position when results shrink.
  layout.style.minBlockSize = `${layout.offsetHeight}px`;
}

library.addEventListener('focusin', keepLibraryScrollRange);
library.addEventListener('focusout', event => {
  if (!library.contains(event.relatedTarget)) layout.style.removeProperty('min-block-size');
});
library.addEventListener('pointerdown', event => {
  const control = event.target.closest('button, select');
  if (!control || event.button !== 0) return;
  keepLibraryScrollRange();
  if (!control.matches('select')) event.preventDefault();
  control.focus({ preventScroll: true });
});

search.addEventListener('input', updateList);
sort.addEventListener('change', updateOrder);
flipSort.addEventListener('click', () => {
  sortDirection = sortDirection === 'ascending' ? 'descending' : 'ascending';
  updateOrder();
});
clearFilters.addEventListener('click', () => {
  publicationStatus.value = '';
  theme.value = '';
  year.value = '';
  search.value = '';
  updateList();
});
closeButton.addEventListener('click', () => closeDetail(true));
detail.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDetail(true);
});
