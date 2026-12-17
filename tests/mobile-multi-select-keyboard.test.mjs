// noinspection JSUnusedGlobalSymbols
export default {
  name: 'mobile-multi-select-keyboard',
  width: 390,
  setup() { return {delay:1800}; },
  steps: [
    {name:'keyboard-selection-and-close-behaviors',run(api) {
      api.tap('#toggle-filters');
      const trigger=api.filterTrigger('theme');
      trigger.focus();
      trigger.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
      const menu=api.q('#theme-options');
      api.assert(!menu.hidden && menu.contains(document.activeElement),'Arrow key did not open menu');
      const first=document.activeElement;
      first.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
      api.assert(document.activeElement!==first,'Arrow key did not advance');
      document.activeElement.click();
      api.assert(api.filterValues('theme').length===1 && !menu.hidden,'Selection closed multi-select or failed');
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
      api.assert(menu.hidden && document.activeElement===trigger,'Escape did not restore trigger focus');
      api.tap(trigger);api.tap(trigger);
      api.assert(menu.hidden && getComputedStyle(trigger.parentElement).outlineStyle==='none','Retap left open border');
      api.tap(trigger);api.tap(document.body);
      api.assert(menu.hidden,'Outside tap did not close menu');
    }}
  ]
};
