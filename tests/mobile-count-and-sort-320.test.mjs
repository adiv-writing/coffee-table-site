// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-count-and-sort-320',
  width: 320,
  setup() { return {delay:1800}; },
  steps: [{name:'stable-pill-spacing-and-sort-controls',run(api) {
    const cards=api.rect('#poem-list').top;
    const plain=api.rect('.result-summary').top;
    api.type('Fallen');
    const pill=api.rect('.result-summary'), search=api.rect('#poem-search');
    api.assert(pill.top>plain && pill.top>search.bottom,'Pill overlaps search or plain count is too low');
    const gap=pill.top-search.bottom;
    const divider=api.rect('.poetry-results-heading').bottom-pill.bottom;
    api.assert(Math.abs(gap-divider)<=1 && gap>0 && gap<12,'Pill gaps are uneven or excessive');
    api.q('#poem-search').focus();
    api.assert(api.rect('.result-summary').top===pill.top,'Search focus moved pill');
    api.type('no matching poem');
    api.assert(api.rect('.result-summary').top===pill.top && api.rect('#poem-list').top===cards,'Zero results shifted count or poems');
    api.tap('#reset-results');
    api.tap('#toggle-filters');
    api.assert(api.q('#filter-options').contains(api.q('#poem-sort-control')),'Sort is outside mobile popup');
    const size=api.rect('#poem-sort');
    for(const value of ['date','title','status']) {
      api.select('#poem-sort',value);
      api.assert(api.rect('#poem-sort').width===size.width && api.rect('#poem-sort').height===size.height,'Sort button resized for '+value);
      api.assert(api.q('#poem-sort').scrollWidth<=api.q('#poem-sort').clientWidth,'Sort text clipped');
    }
    api.expectSortToggleStyle();
    const border=api.style('#flip-poem-sort').borderWidth;
    api.tap('#flip-poem-sort');
    api.assert(api.q('#flip-poem-sort').dataset.direction==='descending','Sort direction did not change');
    api.assert(api.style('#flip-poem-sort').borderWidth===border && api.style('#flip-poem-sort').borderRadius!=='0px','Sort arrow lost rounded thin border');
    api.toggleFilter('theme','Romance');
    api.tap('#reset-results');
    api.assert(api.q('#toggle-filters').getAttribute('aria-expanded')==='false','Clear did not collapse popup');
  }}]
};
