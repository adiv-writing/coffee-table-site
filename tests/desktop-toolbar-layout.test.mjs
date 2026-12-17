// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-toolbar-layout',
  width: 1200,
  setup() { return {delay: 1800}; },
  steps: [
    {name: 'stable-count-and-sorting', run(api) {
      api.expectLayout();
      api.expectStableToolbar();
      api.expectSortToggleStyle();
    }}
  ]
};
