// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-home-handwriting-recovery',
  width: 1200,
  start: 'index.html',
  network: [{"match":"handwriting-font\\.js$","failures":1},{"match":"phrases\\.js$","failures":1}],
  setup(api, step) {
    if (step === 0) { return {loading: true, delay: 13000}; }
    return {delay: 1800};
  },
  steps: [
    {name: 'home-image-and-handwriting', run(api) {
      api.expectHome();
      api.go('.site-nav [data-featured]');
    }},
    {name: 'featured-poem', run(api) {
      api.expectFeatured();
      api.go('.reading-back');
    }},
    {name: 'library-from-featured', run(api) {
      api.assert(api.q('#poem-count').textContent === '5 poems', 'Featured entry preserved unwanted filters');
      api.expectLayout();
    }}
  ]
};
