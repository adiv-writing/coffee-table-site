// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-compact-toolbar-layout',
  width: 800,
  setup() { return {delay: 1800}; },
  steps: [
    {name: 'compact-stable-count-and-sorting', run(api) {
      api.expectLayout();
      api.expectStableToolbar();
    }}
  ]
};
