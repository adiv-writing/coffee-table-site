// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-multi-select-filters',
  width: 390,
  setup() { return {delay:1800}; },
  steps: [
    {name:'selection-counts-checkmarks-and-all-resets',run(api) {
      api.tap('#toggle-filters');
      const trigger=api.filterTrigger('theme'), font=getComputedStyle(trigger).fontFamily;
      api.toggleFilter('theme','Romance');
      api.assert(trigger.textContent==='Romance' && getComputedStyle(trigger).color==='rgb(255, 255, 255)','Single selected value style');
      api.assert(getComputedStyle(trigger).fontFamily===font,'Selected font changed');
      api.toggleFilter('theme','Nature');
      api.assert(trigger.textContent==='Theme (2)' && api.q('#poem-count').textContent==='4 of 5 poems','Multiple theme count or OR matching failed');
      for(const term of ['Romance','Nature']) {
        const option=api.filterOption('theme',term);
        api.assert(option.getAttribute('aria-checked')==='true' && getComputedStyle(option.querySelector('.filter-check')).visibility==='visible','Missing selected checkmark');
      }
      api.toggleFilter('poem-status','Published');api.toggleFilter('poem-status','Upcoming');
      api.toggleFilter('publication-year','2026');api.toggleFilter('publication-year','2027');
      api.assert(api.filterTrigger('poem-status').textContent==='Status (2)' && api.filterTrigger('publication-year').textContent==='Year (2)','Status/year count labels');
      api.toggleFilter('theme','Romance');
      const removed=api.filterOption('theme','Romance');
      api.assert(removed.getAttribute('aria-checked')==='false' && getComputedStyle(removed).backgroundColor==='rgba(0, 0, 0, 0)','Deselected option kept highlight');
      api.assert(getComputedStyle(removed.querySelector('.filter-check')).visibility==='hidden','Deselected check stayed visible');
      api.assert(trigger.textContent==='Nature' && api.q('#poem-count').textContent==='1 of 5 poems','Deselect did not update immediately');
      api.toggleFilter('theme','');
      api.assert(trigger.textContent==='Theme' && api.filterValues('theme').length===0,'All Themes failed');
      api.assert(api.filterValues('poem-status').length===2 && api.filterValues('publication-year').length===2,'All Themes reset another filter');
      api.assert(api.q('#poem-count').textContent==='5 of 5 poems','Active filters did not match all records');
      api.toggleFilter('poem-status','');api.toggleFilter('publication-year','');
      api.assert(api.q('#poem-count').textContent==='5 poems','Default count not restored');
      api.assert(getComputedStyle(trigger).color!=='rgb(255, 255, 255)','Default retained selected text color');
    }}
  ]
};
