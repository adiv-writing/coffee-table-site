// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-search-history-denied-storage',
  width: 1200,
  setup(api) { api.denyStorage(); return {delay:1800}; },
  steps: [
    {name:'search-works-with-storage-disabled',run(api) {
      api.tap('#poem-search'); api.type('Fallen');
      api.key('#poem-search','Enter');
      api.assert(api.q('#poem-count').textContent==='1 of 5 poems','Storage failure broke filtering');
      api.tap('#clear-search'); api.tap('#poem-search');
      api.assert(api.q('#poem-count').textContent==='5 poems' && api.q('#search-history').hidden,'Storage failure broke clearing');
    }}
  ]
};
