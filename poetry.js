const filters = document.querySelector('.poetry-filters');
const search = document.querySelector('#poem-search');
const clearSearch = document.querySelector('#clear-search');
const toggleFilters = document.querySelector('#toggle-filters');
const resetResults = document.querySelector('#reset-results');
toggleFilters.addEventListener('click', () => {
  const expanded = toggleFilters.getAttribute('aria-expanded') === 'true';
  toggleFilters.setAttribute('aria-expanded', String(!expanded));
  if (expanded) closeMultiFilters();
});
document.addEventListener('pointerdown', event => {
  if (compactLibrary.matches && !toggleFilters.contains(event.target)
      && !document.querySelector('#filter-options').contains(event.target)) {
    toggleFilters.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compactLibrary.matches
      && toggleFilters.getAttribute('aria-expanded') === 'true') {
    toggleFilters.setAttribute('aria-expanded', 'false');
    toggleFilters.focus({preventScroll: true});
  }
});
const publicationStatus = document.querySelector('#poem-status');
const theme = document.querySelector('#theme');
const year = document.querySelector('#publication-year');
const multiFilterControls = [publicationStatus, theme, year];
function selectedFilterValues(control) {
  return [...control.selectedOptions].map(option => option.value).filter(Boolean);
}
function syncMultiFilter(control) {
  const wrapper = control.parentElement;
  const values = selectedFilterValues(control);
  const name = wrapper.dataset.filterName;
  wrapper.querySelector('.filter-value').textContent = values.length === 1
    ? values[0] : values.length ? name + ' (' + values.length + ')' : name;
  wrapper.querySelector('.filter-label').setAttribute('aria-label',
    name + ': ' + (values.length ? values.join(', ') : 'All'));
  for (const button of wrapper.querySelectorAll('[role="menuitemcheckbox"]')) {
    const checked = button.dataset.value ? values.includes(button.dataset.value) : values.length === 0;
    button.setAttribute('aria-checked', String(checked));
  }
}
function closeMultiFilters(except) {
  for (const control of multiFilterControls) {
    const wrapper = control.parentElement;
    if (wrapper === except) continue;
    const menu = wrapper.querySelector('.filter-menu');
    if (menu) {
      menu.hidden = true;
      wrapper.querySelector('.filter-label').setAttribute('aria-expanded', 'false');
    }
  }
}
function enhanceMultiFilter(control, values) {
  const label = control.parentElement;
  const wrapper = document.createElement('div');
  wrapper.className = 'poetry-select multi-filter';
  wrapper.dataset.filterName = label.querySelector('.filter-label').textContent;
  wrapper.hidden = label.hidden;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'filter-label';
  trigger.innerHTML = '<span class="filter-value"></span>';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', control.id + '-options');
  const menu = document.createElement('ul');
  menu.id = control.id + '-options';
  menu.className = 'filter-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', wrapper.dataset.filterName);
  menu.hidden = true;
  control.multiple = true;
  control.hidden = true;
  for (const option of control.options) {
    option.selected = Boolean(option.value) && values.includes(option.value);
    const item = document.createElement('li');
    item.setAttribute('role', 'none');
    const button = document.createElement('button');
    button.type = 'button';
    button.tabIndex = -1;
    button.setAttribute('role', 'menuitemcheckbox');
    button.dataset.value = option.value;
    const text = document.createElement('span');
    text.textContent = option.textContent;
    const check = document.createElement('span');
    check.className = 'filter-check';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓';
    button.append(text, check);
    button.addEventListener('click', () => {
      if (!option.value) [...control.options].forEach(entry => { entry.selected = false; });
      else option.selected = !option.selected;
      control.dispatchEvent(new Event('change', {bubbles: true}));
    });
    item.append(button);
    menu.append(item);
  }
  label.replaceWith(wrapper);
  wrapper.append(trigger, control, menu);
  wrapper.addEventListener('pointerdown', () => wrapper.classList.remove('keyboard-navigation'));
  function openMenu() {
    closeMultiFilters(wrapper);
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  }
  trigger.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else { menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); }
  });
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    wrapper.classList.add('keyboard-navigation');
    event.preventDefault();
    openMenu();
    const buttons = [...menu.querySelectorAll('button')];
    (event.key === 'ArrowDown' ? buttons[0] : buttons.at(-1)).focus();
  });
  menu.addEventListener('keydown', event => {
    wrapper.classList.add('keyboard-navigation');
    const buttons = [...menu.querySelectorAll('button')];
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      let index = buttons.indexOf(document.activeElement);
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = buttons.length - 1;
      else index = (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[index].focus();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeMultiFilters();
      trigger.focus();
    }
  });
  wrapper.addEventListener('focusout', event => {
    if (!wrapper.contains(event.relatedTarget)) closeMultiFilters();
  });
  syncMultiFilter(control);
}
document.addEventListener('pointerdown', event => {
  closeMultiFilters(event.target.closest('.multi-filter'));
});
const sortControl = document.querySelector('#poem-sort-control');
const sort = document.querySelector('#poem-sort');
const flipSort = document.querySelector('#flip-poem-sort');
const list = document.querySelector('#poem-list');
const results = document.querySelector('#poem-results');
const library = document.querySelector('.poetry-library');
const layout = document.querySelector('.poetry-layout');
const compactLibrary = matchMedia('(max-width: 750px)');
const sortDesktopSlot = document.createComment('Desktop sort controls');
sortControl.before(sortDesktopSlot);
function placeSortControls() {
  if (compactLibrary.matches) document.querySelector('#filter-options').append(sortControl);
  else sortDesktopSlot.before(sortControl);
}
placeSortControls();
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
    q: search.value,
    status: selectedFilterValues(publicationStatus),
    theme: selectedFilterValues(theme),
    year: selectedFilterValues(year),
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
  clearSearch.hidden = !search.value;
  const context = currentFilters();
  multiFilterControls.forEach(syncMultiFilter);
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
  const filtered = Boolean(context.q || context.status.length || context.theme.length || context.year.length);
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
for (const [control, key] of [[publicationStatus, 'status'], [theme, 'theme'], [year, 'year']]) {
  enhanceMultiFilter(control, libraryContext.state[key]);
}
sort.value = libraryContext.state.sort;
if (sort.selectedIndex < 0) sort.selectedIndex = 0;
filters.hidden = false;
updateOrder();
const resultsObserver = new ResizeObserver(alignDetail);
resultsObserver.observe(list);
resultsObserver.observe(sortControl.parentElement);
filters.addEventListener('change', updateList);
compactLibrary.addEventListener('change', () => {
  placeSortControls();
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
// Programmatic focus can retain keyboard focus styling on the first pointer press.
flipSort.addEventListener('pointerdown', () => flipSort.classList.add('pointer-focus'));
flipSort.addEventListener('blur', () => flipSort.classList.remove('pointer-focus'));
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
  for (const control of multiFilterControls) {
    [...control.options].forEach(option => { option.selected = false; });
  }
  closeMultiFilters();
  search.value = '';
  updateList();
});
detail.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDetail(true);
});

// Store only completed searches. Native browser suggestions are not accessible here.
const searchHistory = document.querySelector('#search-history');
const searchHistoryKey = 'coffee-table-poetry-search-history';
let activeSuggestion = -1;
let interactingWithHistory = false;

/** @returns {string[]} */
function recentSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(searchHistoryKey) || '[]');
    if (!Array.isArray(saved)) return [];
    const unique = [];
    for (const value of saved) {
      if (typeof value !== 'string' || !value.trim()) continue;
      const term = value.trim().slice(0, 120);
      if (!unique.some(old => old.toLowerCase() === term.toLowerCase())) unique.push(term);
      if (unique.length === 10) break;
    }
    return unique;
  } catch {
    return [];
  }
}
function storeSearches(values) {
  try { localStorage.setItem(searchHistoryKey, JSON.stringify(values.slice(0, 10))); }
  catch { /* Search remains usable when storage is unavailable. */ }
}
function rememberSearch() {
  const value = search.value.trim().slice(0, 120);
  if (value) storeSearches([value, ...recentSearches()
    .filter(old => old.toLowerCase() !== value.toLowerCase())]);
}
function closeSearchHistory() {
  searchHistory.hidden = true;
  search.setAttribute('aria-expanded', 'false');
  search.removeAttribute('aria-activedescendant');
  activeSuggestion = -1;
}
function showSearchHistory() {
  const query = search.value.trim().toLowerCase();
  const values = recentSearches().filter(value => value.toLowerCase().includes(query));
  searchHistory.replaceChildren(...values.map((value, index) => {
    const option = document.createElement('li');
    option.id = 'recent-search-' + index;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    const text = document.createElement('span');
    text.textContent = String(value);
    option.append(text);
    return option;
  }));
  activeSuggestion = -1;
  search.removeAttribute('aria-activedescendant');
  searchHistory.hidden = values.length === 0;
  searchHistory.scrollTop = 0;
  search.setAttribute('aria-expanded', String(values.length > 0));
}
function chooseSearch(option) {
  search.value = option.textContent;
  rememberSearch();
  search.focus({preventScroll: true});
  closeSearchHistory();
  updateList();
}
// Prune any older saved list immediately, including entries beyond the tenth.
storeSearches(recentSearches());
search.addEventListener('focus', showSearchHistory);
let searchWasFocused = false;
search.addEventListener('pointerdown', () => { searchWasFocused = document.activeElement === search; });
search.addEventListener('click', () => {
  if (searchWasFocused && !searchHistory.hidden) closeSearchHistory();
  else showSearchHistory();
  searchWasFocused = false;
});
search.addEventListener('input', showSearchHistory);
search.addEventListener('change', rememberSearch);
search.addEventListener('blur', () => {
  rememberSearch();
  if (!interactingWithHistory) closeSearchHistory();
});
let historyPress = null;
searchHistory.addEventListener('pointerdown', event => {
  interactingWithHistory = true;
  historyPress = {
    option: event.target.closest('[role="option"]'),
    x: event.clientX,
    y: event.clientY
  };
  if (event.pointerType === 'mouse') event.preventDefault();
});
searchHistory.addEventListener('pointermove', event => {
  if (historyPress && Math.hypot(event.clientX-historyPress.x, event.clientY-historyPress.y)>8) {
    historyPress = null;
  }
});
searchHistory.addEventListener('pointercancel', () => {
  historyPress = null;
  interactingWithHistory = false;
});
searchHistory.addEventListener('pointerup', event => {
  const option = event.target.closest('[role="option"]');
  if (historyPress?.option === option && option) {
    event.preventDefault();
    chooseSearch(option);
  }
  historyPress = null;
  interactingWithHistory = false;
});
searchHistory.addEventListener('click', event => {
  const option = event.target.closest('[role="option"]');
  if (option && !searchHistory.hidden) chooseSearch(option);
});
clearSearch.addEventListener('click', () => {
  search.value = '';
  updateList();
  search.focus({preventScroll: true});
  closeSearchHistory();
});
document.addEventListener('pointerdown', event => {
  if (!search.closest('.poetry-search').contains(event.target)) {
    interactingWithHistory = false;
    closeSearchHistory();
  }
});
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeSearchHistory(); return; }
  if (event.key === 'Enter') {
    event.preventDefault();
    const option = searchHistory.children[activeSuggestion];
    if (option && !searchHistory.hidden) chooseSearch(option);
    else { rememberSearch(); closeSearchHistory(); }
    return;
  }
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  if (searchHistory.hidden) showSearchHistory();
  const options = [...searchHistory.children];
  if (!options.length) return;
  event.preventDefault();
  const direction = event.key === 'ArrowDown' ? 1 : -1;
  activeSuggestion = activeSuggestion < 0
    ? (direction > 0 ? 0 : options.length - 1)
    : (activeSuggestion + direction + options.length) % options.length;
  options.forEach((option, index) => option.setAttribute('aria-selected', String(index === activeSuggestion)));
  const selected = options[activeSuggestion];
  search.setAttribute('aria-activedescendant', selected.id);
  selected.scrollIntoView({block: 'nearest'});
});

window.libraryReady = true;
