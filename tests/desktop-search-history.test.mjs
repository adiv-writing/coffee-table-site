// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-search-history',
  width: 1200,
  setup(api) { api.seedHistory(['Fallen Angels', 'Aster']); return {delay:1800}; },
  steps: [
    {name:'tap-select-and-clear-history',run(api) {
      const history=api.q('#search-history'), search=api.q('#poem-search');
      api.tap(search);
      api.assert(!history.hidden, 'First tap did not open history');
      api.tap(search);
      api.assert(history.hidden, 'Second tap did not close history');
      api.tap(search);
      api.tap(history.firstElementChild, 'touch');
      api.assert(search.value==='Fallen Angels' && history.hidden, 'Touch selection failed');
      api.assert(api.q('#poem-count').textContent==='1 of 5 poems', 'History did not filter results');
      api.tap('#clear-search');
      api.assert(search.value==='' && api.q('#clear-search').hidden && history.hidden, 'Clear left stale input or suggestions');
      api.tap(search);
      api.assert(!history.hidden, 'Retap after clear did not open history');
      api.tap(history.firstElementChild);
      api.assert(search.value==='Fallen Angels', 'Mouse selection failed');
      api.tap('#clear-search');
      api.type('Aster');
      api.tap('#clear-search');
      api.assert(search.value==='' && api.q('#poem-count').textContent==='5 poems', 'Repeated clear failed');
      api.tap(search);
      api.key('#poem-search','Escape');
      api.assert(history.hidden, 'Escape did not close history');
      api.tap(search);
      api.tap(document.body);
      api.assert(history.hidden, 'Outside tap did not close history');
    }}
  ]
};
