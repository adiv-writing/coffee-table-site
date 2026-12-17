const filters = document.querySelector('.poetry-filters');
const search = document.querySelector('#poem-search');
const toggleFilters = document.querySelector('#toggle-filters');
const resetResults = document.querySelector('#reset-results');
toggleFilters.addEventListener('click', () => {
  const expanded = toggleFilters.getAttribute('aria-expanded') === 'true';
  toggleFilters.setAttribute('aria-expanded', String(!expanded));
});
const publicationStatus = document.querySelector('#poem-status');
const theme = document.querySelector('#theme');
const year = document.querySelector('#publication-year');
const sortControl = document.querySelector('#poem-sort-control');
const sort = document.querySelector('#poem-sort');
const flipSort = document.querySelector('#flip-poem-sort');
const list = document.querySelector('#poem-list');
const results = document.querySelector('#poem-results');
const library = document.querySelector('.poetry-library');
const layout = document.querySelector('.poetry-layout');
const compactLibrary = matchMedia('(max-width: 750px)');
const clearTooltip = document.querySelector('#clear-filter-tooltip');
function updateClearTooltip() {
  clearTooltip.hidden = compactLibrary.matches;
  if (compactLibrary.matches) resetResults.removeAttribute('aria-describedby');
  else resetResults.setAttribute('aria-describedby', clearTooltip.id);
}
updateClearTooltip();
const count = document.querySelector('#poem-count');
const detail = document.querySelector('#poem-detail');
const detailTitle = document.querySelector('#poem-detail-title');
const detailJournal = document.querySelector('#poem-journal');
const detailDate = document.querySelector('#poem-date');
const detailThemes = document.querySelector('#poem-themes');
const detailNote = document.querySelector('#poem-note');
const readMore = document.querySelector('#poem-read-more');

/**
 * @typedef {Object} LibraryPoem
 * @property {string[]} tags
 * @property {string} authorNote
 * @property {string} dateLabel
 * @property {HTMLElement} item
 * @property {HTMLButtonElement} button
 * @property {?string} href
 * @property {string} title
 * @property {string} status
 * @property {string} magazine
 * @property {string} publicationDate
 */
// The static link works even if enhancements fail to load.
/** @type {LibraryPoem[]} */
const poems = Array.from(list.children, item => {
  const row = item.querySelector('.poem-row');
  const button = document.createElement('button');
  button.className = row.className;
  button.type = 'button';
  button.setAttribute('aria-controls', 'poem-detail');
  button.setAttribute('aria-expanded', 'false');
  button.append(...row.childNodes);
  row.replaceWith(button);
  /** @type {{tags: string[], authorNote: string, dateLabel: string}} */
  const metadata = JSON.parse(item.dataset.detail);
  return {
    tags: metadata.tags,
    authorNote: metadata.authorNote,
    dateLabel: metadata.dateLabel,
    item, button,
    href: row.getAttribute('href'),
    title: button.querySelector('.poem-title').textContent || '',
    status: button.querySelector('.poem-status').textContent || '',
    magazine: button.querySelector('cite').textContent || '',
    publicationDate: button.querySelector('time').dateTime
  };
});

/** @type {?LibraryPoem} */
let selectedPoem = null;
let orderedPoems = poems;
let sortDirection = libraryContext.state.order === 'desc' ? 'descending' : 'ascending';

function currentFilters() {
  return {
    q: search.value, status: publicationStatus.value, theme: theme.value, year: year.value,
    sort: sort.value, order: sortDirection === 'descending' ? 'desc' : ''
  };
}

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
    tag.textContent = String(label);
    return tag;
  }));
  detailThemes.hidden = poem.tags.length === 0;
  detailNote.querySelector('p').textContent = poem.authorNote;
  detailNote.hidden = !poem.authorNote;
  readMore.hidden = !poem.href;
  if (poem.href) readMore.href = libraryContext.url(poem.href, currentFilters());
  else readMore.removeAttribute('href');
  detail.hidden = false;
  alignDetail();
  if (focus && !compactLibrary.matches) detail.focus({ preventScroll: true });
}

function updateList() {
  const context = currentFilters();
  for (const control of [publicationStatus, theme, year]) {
    const label = control.parentElement.querySelector('.filter-label');
    label.dataset.default ??= label.textContent;
    label.textContent = control.value || label.dataset.default;
  }
  const url = libraryContext.url(location.href, context);
  if (url !== location.href) history.replaceState(history.state, '', url);
  if (selectedPoem?.href) readMore.href = libraryContext.url(selectedPoem.href, context);
  const matchingPoems = orderedPoems.filter(poem => libraryContext.matches(poem, context));
  const firstMatch = matchingPoems[0];
  const visible = matchingPoems.length;
  const matchingSet = new Set(matchingPoems);
  for (const poem of orderedPoems) {
    poem.item.hidden = !matchingSet.has(poem);
  }

  sortControl.hidden = visible === 0;
  const filtered = Boolean(context.q || context.status || context.theme || context.year);
  resetResults.hidden = !filtered;
  if (filtered) {
    count.textContent = visible + ' of ' + poems.length + ' poems';
  } else {
    count.textContent = visible === 0 ? 'No poems match your filters.' : visible + (visible === 1 ? ' poem' : ' poems');
  }
  if (compactLibrary.matches) {
    if (selectedPoem?.item.hidden) closeDetail();
    return;
  }
  if (!firstMatch) closeDetail();
  else if (selectedPoem !== firstMatch) openDetail(firstMatch, { focus: false });
  else alignDetail();
}

function updateOrder() {
  const descending = sortDirection === 'descending';
  const nextDirection = descending ? 'ascending' : 'descending';
  flipSort.dataset.direction = sortDirection;
  flipSort.setAttribute('aria-label', `Switch to ${nextDirection} sort`);
  orderedPoems = [...poems].sort(libraryContext.compare(currentFilters()));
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
search.value = libraryContext.state.q;
for (const [control, key] of [[publicationStatus, 'status'], [theme, 'theme'], [year, 'year'], [sort, 'sort']]) {
  control.value = libraryContext.state[key];
  if (control.selectedIndex < 0) control.selectedIndex = 0;
}
filters.hidden = false;
updateOrder();
const resultsObserver = new ResizeObserver(alignDetail);
resultsObserver.observe(list);
resultsObserver.observe(sortControl.parentElement);
filters.addEventListener('change', updateList);
compactLibrary.addEventListener('change', () => {
  updateClearTooltip();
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
resetResults.addEventListener('click', () => {
  toggleFilters.setAttribute('aria-expanded', 'false');
  publicationStatus.value = '';
  theme.value = '';
  year.value = '';
  search.value = '';
  updateList();
});
detail.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDetail(true);
});

window.libraryReady = true;
