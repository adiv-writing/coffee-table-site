// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-multi-filter-navigation',
  width: 390,
  setup() { return {delay:1800}; },
  steps: [
{name:'select-multiple-values',run(api) {
  api.tap('#toggle-filters');
  api.toggleFilter('poem-status','Published');api.toggleFilter('poem-status','Upcoming');
  api.toggleFilter('theme','Romance');api.toggleFilter('theme','Nature');
  api.toggleFilter('publication-year','2026');api.toggleFilter('publication-year','2027');
  api.select('#poem-sort','title');
  api.assert(api.q('#poem-count').textContent==='4 of 5 poems','OR within filters and AND between filters failed');
  const params=new URLSearchParams(location.search);
  for(const key of ['status','theme','year']) api.assert(params.getAll(key).length===2,'URL lost multiple '+key);
  api.reload();
}},
{name:'restore-multiple-values-on-refresh',run(api) {
  for(const id of ['poem-status','theme','publication-year']) api.assert(api.filterValues(id).length===2,'Reload lost '+id);
  api.assert(api.q('#poem-sort').value==='title','Reload lost sorting');
  api.click('#poem-list > li:not([hidden]) button');
  api.go('#poem-read-more');
}},
{name:'first-of-four',run(api) {
  api.assert(api.q('#poem-position').textContent==='1/4' && api.q('h1').textContent==='Aster','First filtered poem');
  api.assert(!api.q('#previous-poem').hasAttribute('href'),'First poem had previous link');
  api.go('#next-poem');
}},
{name:'second-of-four',run(api) {
  api.assert(api.q('#poem-position').textContent==='2/4' && api.q('h1').textContent==='Fallen Angels','Second filtered poem');
  api.go('#next-poem');
}},
{name:'third-of-four',run(api) {
  api.assert(api.q('#poem-position').textContent==='3/4' && api.q('h1').textContent==='Other','OR theme selection omitted Nature poem');
  api.go('#next-poem');
}},
{name:'last-of-four',run(api) {
  api.assert(api.q('#poem-position').textContent==='4/4' && api.q('h1').textContent==='Zephyr','Last filtered poem');
  api.assert(!api.q('#next-poem').hasAttribute('href'),'Last poem had next link');
  api.go('#previous-poem');
}},
{name:'navigate-backward',run(api) {
  api.assert(api.q('#poem-position').textContent==='3/4' && api.q('h1').textContent==='Other','Previous link lost sequence');
  api.go('.reading-back');
}},
{name:'return-to-multi-filtered-library',run(api) {
  for(const id of ['poem-status','theme','publication-year']) api.assert(api.filterValues(id).length===2,'Return lost '+id);
  api.assert(api.q('#poem-count').textContent==='4 of 5 poems' && api.q('#poem-sort').value==='title','Return lost results or sort');
  api.tap('#reset-results');
  api.assert(['status','theme','year','q'].every(key=>!new URLSearchParams(location.search).has(key)) && api.q('#poem-sort').value==='title' && api.q('#poem-count').textContent==='5 poems','Clear did not reset URL or count');
}}
  ]
};
