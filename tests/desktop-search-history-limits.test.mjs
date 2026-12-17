// noinspection JSUnusedGlobalSymbols
export default {
  name: 'desktop-search-history-limits',
  width: 1200,
  setup(api, step) { if(step===0) api.seedHistory(Array.from({length:12},(_,i)=>'Term '+i)); return {delay:1800}; },
  steps: [
    {name:'ten-recent-searches-five-visible-rows',run(api) {
      api.assert(api.savedHistory().length===10 && !api.savedHistory().includes('Term 10'), 'Old entries were not pruned');
      api.tap('#poem-search');
      const menu=api.q('#search-history');
      api.assert(menu.children.length===10 && menu.clientHeight===200 && menu.scrollHeight>menu.clientHeight,'History did not scroll after five rows');
      api.assert(getComputedStyle(menu.children[1]).borderTopWidth==='1px', 'History separators missing');
      for(let n=0;n<6;n++) api.key('#poem-search','ArrowDown');
      api.assert(menu.scrollTop>0, 'Keyboard selection did not scroll into view');
      api.key('#poem-search','Enter');
      api.assert(api.q('#poem-search').value==='Term 5' && menu.hidden,'Keyboard selection failed');
      api.type('Fresh term'); api.key('#poem-search','Enter');
      api.type('fresh TERM'); api.key('#poem-search','Enter');
      const saved=api.savedHistory();
      api.assert(saved.length===10 && saved[0]==='fresh TERM','History did not retain newest ten');
      api.assert(saved.filter(term=>term.toLowerCase()==='fresh term').length===1,'History contains duplicates');
      api.type('');
      api.reload();
    }},
    {name:'history-persists-on-refresh',run(api) {
      api.assert(api.savedHistory()[0]==='fresh TERM' && api.savedHistory().length===10,'History lost on reload');
      api.tap('#poem-search');
      const menu=api.q('#search-history'), option=menu.firstElementChild;
      option.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:10,clientY:10}));
      option.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'touch',clientX:10,clientY:40}));
      option.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',clientX:10,clientY:40}));
      api.assert(api.q('#poem-search').value==='', 'Scrolling history selected an entry');
    }}
  ]
};
