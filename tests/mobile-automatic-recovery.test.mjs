// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-automatic-recovery',
  width: 390,
  setup(api) {
    api.failFirstAssets();
    return {loading: true, delay: 4200};
  },
  steps: [
    {name: 'filter-library', run(api) {
      api.expectLayout();
      api.click('#toggle-filters');
      api.select('#poem-status', 'Published');
      api.select('#theme', 'Romance');
      api.select('#poem-sort', 'title');
      api.expectLibrary();
      api.click('#poem-list > li:not([hidden]) button');
      api.go('#poem-read-more');
    }},
    {name: 'read-first', run(api) {
      api.expectReading(1, 'Aster');
      api.go('#next-poem');
    }},
    {name: 'read-second', run(api) {
      api.expectReading(2, 'Fallen Angels');
      api.expectMissingPhoto();
      api.go('#next-poem');
    }},
    {name: 'read-third', run(api) {
      api.expectReading(3, 'Zephyr');
      api.go('#previous-poem');
    }},
    {name: 'return-second', run(api) {
      api.expectReading(2, 'Fallen Angels');
      api.go('#previous-poem');
    }},
    {name: 'return-first', run(api) {
      api.expectReading(1, 'Aster');
      api.go('.reading-back');
    }},
    {name: 'restore-library', run(api) {
      api.expectLibrary();
      api.expectLayout();
      api.expectResetAndEmpty();
    }}
  ]
};
