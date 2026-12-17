// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-search-history-corrupt-storage',
  width: 1200,
  setup(api) { api.corruptHistory(); return {delay:1800}; },
  steps: [
    {name:'malformed-history-does-not-break-search',run(api) {
      api.tap('#poem-search');
      api.assert(api.q('#search-history').hidden,'Malformed history produced suggestions');
      api.type('Fallen');
      api.assert(api.q('#poem-count').textContent==='1 of 5 poems','Malformed history broke search');
      api.key('#poem-search','Enter');
      api.assert(api.savedHistory()[0]==='Fallen','Could not replace malformed history');
      api.tap('#clear-search');
      api.assert(api.q('#poem-count').textContent==='5 poems','Search reset failed');
    }}
  ]
};
