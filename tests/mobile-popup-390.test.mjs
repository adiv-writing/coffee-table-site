// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-popup-390',
  width: 390,
  setup() { return {delay:1800}; },
  steps: [
{name:'anchored-popup-does-not-shift-content',run(api) {
  const before=api.rect('#poem-list').top;
  api.tap('#toggle-filters');
  const panel=api.rect('#filter-options'),button=api.rect('#toggle-filters');
  api.assert(api.style('#filter-options').position==='absolute' && panel.top>=button.bottom,'Popup is not anchored below toggle');
  api.assert(panel.width<=220 && panel.height>144,'Popup is not narrow and vertical');
  api.assert(Math.abs(api.rect('#poem-list').top-before)<1,'Opening popup shifted poems');
  const labels=['poem-status','theme','publication-year'].map(id=>api.filterTrigger(id).getBoundingClientRect());
  api.assert(labels[0].bottom<labels[1].top && labels[1].bottom<labels[2].top,'Filters are not vertically stacked');
  for(const selector of ['#poem-sort','#flip-poem-sort']) api.assert(api.rect(selector).height===labels[0].height,'Sort height differs from filters');
  api.assert(api.style('#poem-sort-control').borderTopWidth==='1px','Sort divider missing');
  const indicator=api.style('.multi-filter:has(#theme)','::after').transform;
  api.tap(api.filterTrigger('theme'));
  api.assert(api.style('.multi-filter:has(#theme)','::after').transform===indicator,'Caret enlarged when focused');
  const option=api.filterOption('theme','Romance');
  api.tap(option);
  api.assert(api.style('#theme-options').scrollbarWidth===api.style('#search-history').scrollbarWidth,'Scrollbar width differs');
  api.assert(api.style('#theme-options').scrollbarColor===api.style('#search-history').scrollbarColor,'Scrollbar colors differ');
  api.assert(api.style('#clear-filter-tooltip').display==='none','Desktop tooltip visible on mobile');
  api.assert(api.rect('#poem-list').top===before,'Selecting filter moved cards');
  api.tap('#toggle-filters');api.tap('#toggle-filters');
  api.tap(document.body);
  api.assert(api.q('#toggle-filters').getAttribute('aria-expanded')==='false','Outside tap did not dismiss panel');
}}
  ]
};
