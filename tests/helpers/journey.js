(() => {
  // Reading navigation tests must exercise the same fragment-free URLs as readers.
  const [name, indexText] = location.hash ? location.hash.slice(1).split('~')
    : [location.pathname.split('/')[2], window.frameElement.dataset.step];
  const definition = Reflect.get(window, 'browserTests').find(test => test.name === name);
  const index = Number(indexText || 0);
  const step = definition.steps[index];
  const q = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  // Every iframe uses the same origin. Namespace persisted data per test.
  const storage = {
    get: Storage.prototype.getItem,
    set: Storage.prototype.setItem,
    remove: Storage.prototype.removeItem
  };
  for (const [method, original] of [['getItem', storage.get], ['setItem', storage.set], ['removeItem', storage.remove]]) {
    Storage.prototype[method] = function(key, ...args) {
      return original.call(this, 'test:' + name + ':' + key, ...args);
    };
  }
  const report = message => parent.postMessage(name + ' ' + step.name + ' ' + message, '*');
  window.addEventListener('error', e => report('FAIL ' + e.message));
  window.addEventListener('unhandledrejection', e => report('FAIL ' + String(e.reason)));
  const api = {
    q, assert,
    rect(selector) { return q(selector).getBoundingClientRect(); },
    style(selector, pseudo) { return getComputedStyle(q(selector), pseudo); },
    type(value) {
      q('#poem-search').value = value;
      q('#poem-search').dispatchEvent(new Event('input', {bubbles: true}));
    },
    key(selector, key) {
      q(selector).dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}));
    },
    tap(selector, pointerType = 'mouse') {
      const element = typeof selector === 'string' ? q(selector) : selector;
      assert(element, 'Missing tap target: ' + selector);
      const down = new PointerEvent('pointerdown', {bubbles:true, cancelable:true, pointerType, button:0, clientX:10, clientY:10});
      element.dispatchEvent(down);
      if (!down.defaultPrevented && element.matches('input, button')) element.focus({preventScroll:true});
      element.dispatchEvent(new PointerEvent('pointerup', {bubbles:true, cancelable:true, pointerType, button:0, clientX:10, clientY:10}));
      element.click();
    },
    filterTrigger(id) { return q('#' + id).parentElement.querySelector('.filter-label'); },
    filterOption(id, value) {
      return [...q('#' + id).parentElement.querySelectorAll('[role="menuitemcheckbox"]')]
        .find(option => option.dataset.value === value);
    },
    toggleFilter(id, value) {
      const trigger = api.filterTrigger(id);
      if (trigger.getAttribute('aria-expanded') !== 'true') api.tap(trigger);
      api.tap(api.filterOption(id, value));
    },
    filterValues(id) { return [...q('#' + id).selectedOptions].map(option => option.value).filter(Boolean); },
    seedHistory(values) { localStorage.setItem('coffee-table-poetry-search-history', JSON.stringify(values)); },
    savedHistory() { return JSON.parse(localStorage.getItem('coffee-table-poetry-search-history') || '[]'); },
    corruptHistory() { localStorage.setItem('coffee-table-poetry-search-history', '{invalid JSON'); },
    denyStorage() {
      Storage.prototype.getItem = () => { throw new DOMException('Storage unavailable', 'SecurityError'); };
      Storage.prototype.setItem = () => { throw new DOMException('Storage unavailable', 'SecurityError'); };
    },
    reload() {
      location.hash = name + '~' + (index + 1);
      location.reload();
    },
    expectSortToggleStyle() {
      const selector = '#flip-poem-sort';
      const toggle = q(selector);
      const initial = getComputedStyle(toggle);
      const fill = initial.backgroundColor;
      const border = initial.border;
      const direction = toggle.dataset.direction;
      assert(fill !== 'rgba(0, 0, 0, 0)', 'Sort toggle has no fill');
      for (const attempt of ['first', 'repeat']) {
        api.tap(selector, innerWidth <= 750 ? 'touch' : 'mouse');
        const current = getComputedStyle(toggle);
        assert(current.backgroundColor === fill, 'Sort toggle changed fill on ' + attempt + ' tap');
        assert(current.border === border && current.outlineStyle === 'none' && current.boxShadow === 'none',
          'Sort toggle added a border on ' + attempt + ' tap');
        assert(api.style('#flip-poem-sort span').textDecorationLine === 'none', 'Sort arrow underlined');
        assert((toggle.dataset.direction !== direction) === (attempt === 'first'), 'Unexpected sort direction');
        toggle.blur();
      }
    },
    expectHome() {
      const image = q('.coffee-drawing img');
      assert(image.complete && image.naturalWidth > 0, 'Homepage image did not render');
      assert(image.getBoundingClientRect().width > 0, 'Homepage image has no visible size');
      const paths = [...document.querySelectorAll('.traced-handwriting path')];
      assert(q('.handwriting-scene').classList.contains('has-tracing') && paths.length > 0,
        'Handwriting paths were not generated');
      assert(q('.written-line').textContent.trim().length > 0, 'Handwriting phrase is missing');
      assert(paths.every(path => path.getTotalLength() > 0), 'Invalid handwriting path');
      assert(!q('.traced-handwriting').classList.contains('is-writing'), 'Handwriting never completed');
      assert(q('.traced-handwriting').getBoundingClientRect().height > 0, 'Handwriting has no visible size');
      api.expectFonts();
    },
    expectFonts() {
      for (const name of ['DM Sans', 'Playfair Display']) {
        assert([...document.fonts].some(face => face.family.replaceAll('"', '') === name
          && face.status === 'loaded'), name + ' font did not load');
      }
    },
    expectFeatured() {
      const subscribe = q('.reading-behind-scenes + .reading-subscribe');
      assert(subscribe?.getAttribute('href') === 'index.html#subscribe', 'Missing poem signup link');
      const box = subscribe.getBoundingClientRect();
      const parentBox = subscribe.parentElement.getBoundingClientRect();
      assert(innerWidth <= 750 ? Math.abs(box.left + box.right - parentBox.left - parentBox.right) < 2
        : Math.abs(box.right - parentBox.right) < 1, 'Poem signup alignment');
      assert(q('h1').textContent === 'Fallen Angels', 'Featured link opened the wrong poem');
      assert(q('#reading-text').textContent.includes('Line one'), 'Featured poem text missing');
      assert(q('#poem-position').textContent === '3/4', 'Direct reading order is wrong');
      api.expectFonts();
    },
    failReadingEntry(count) {
      const original = Comment.prototype.before;
      let failures = 0;
      Comment.prototype.before = function(node) {
        if (node.src?.includes('reading.js') && failures++ < count) node.src = 'missing-reading.js';
        return original.call(this, node);
      };
    },
    recoverPhoto() {
      addEventListener('DOMContentLoaded', () => {
        const photo = q('#reading-photo');
        photo.src = 'recovered-draft.png';
        photo.loading = 'eager';
        const reveal = setInterval(() => {
          if (q('#page-loader')) return;
          clearInterval(reveal);
          photo.scrollIntoView();
          const observe = setInterval(() => {
            if (!q('#ink-loader').hidden) {
              window.observedPhotoSpinner = true;
              clearInterval(observe);
            }
          }, 50);
          setTimeout(() => clearInterval(observe), 10000);
        }, 50);
      });
    },
    async expectRecoveredPhoto() {
      const photo = q('#reading-photo');
      const start = performance.now();
      while ((!photo.naturalWidth || !q('#ink-loader').hidden) && performance.now() - start < 12000) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      assert(photo.complete && photo.naturalWidth > 0, 'Photo did not recover');
      assert(window.observedPhotoSpinner, 'Photo spinner was never shown');
      assert(q('#ink-loader').hidden, 'Photo spinner did not clear');
      assert(q('#reading-overview').textContent.includes('Test notes'), 'Photo lost commentary');
    },
    select(selector, value) { const el=q(selector); el.value=value; el.dispatchEvent(new Event('change',{bubbles:true})); },
    click(selector) { assert(q(selector), 'Missing '+selector); q(selector).click(); },
    go(selector) {
      const link=q(selector);
      assert(link?.hasAttribute('href'), 'Missing navigation '+selector);
      link.hash=name+'~'+(index+1); link.click();
    },
    expectLibrary() {
      assert(q('#poem-count').textContent==='3 of 5 poems','Incorrect result count');
      assert([...document.querySelectorAll('#poem-list > li:not([hidden]) .poem-title')].map(el=>el.textContent).join('|')==='Aster|Fallen Angels|Zephyr','Incorrect matching poems or order');
      assert(q('#theme').value==='Romance' && q('#poem-status').value==='Published' && q('#poem-sort').value==='title','Lost filter state');
    },
    expectReading(position, title) {
      assert(q('#poem-position').textContent===position+'/3','Incorrect position');
      assert(q('h1').textContent===title,'Incorrect poem');
      assert(q('#reading-text').textContent.includes('Line one') && q('#reading-overview').textContent.includes('Test notes'),'Text missing');
      assert(q('#previous-poem').hasAttribute('href')===(position>1),'Previous boundary');
      assert(q('#next-poem').hasAttribute('href')===(position<3),'Next boundary');
    },
    expectLayout() {
      assert(document.documentElement.scrollWidth<=innerWidth,'Horizontal overflow');
      const divider = innerWidth > 750 ? '.poetry-filters' : '.poetry-results-heading';
      assert(getComputedStyle(q('.poetry-intro'),'::after').borderBottomWidth===getComputedStyle(q(divider)).borderBottomWidth,'Divider mismatch');
      if(innerWidth >= 1100) {
        const r=s=>q(s).getBoundingClientRect();
        const center=s=>r(s).top+r(s).height/2;
        assert(r('.result-count-slot').left > q('#publication-year').parentElement.getBoundingClientRect().right, 'Count must follow Year');
        assert(r('#poem-sort-control').left > r('.result-count-slot').right, 'Sort must follow count');
        const yearBox = q('#publication-year').parentElement.getBoundingClientRect();
        assert(Math.abs(center('.result-count-slot')-(yearBox.top+yearBox.height/2))<1,'Count is not on filter row');
        assert(Math.abs(center('#poem-sort-control')-(yearBox.top+yearBox.height/2))<1,'Sort is not on filter row');
      }
      if(innerWidth > 750) {
        const r = selector => q(selector).getBoundingClientRect();
        assert(Math.abs(r('#poem-search').left-r('.poetry-library').left)<1, 'Search is not left aligned');
        assert(Math.abs(r('#flip-poem-sort').right-r('.poetry-library').right)<1, 'Sort is not right aligned');
      }
    },
    expectStableToolbar() {
      const rect = selector => q(selector).getBoundingClientRect();
      const snapshot = () => ['#poem-count', '#poem-sort-control'].map(selector => {
        const box = rect(selector);
        return [box.left, box.top];
      });
      const baseline = snapshot();
      api.select('#theme', 'Romance');
      const filtered = snapshot();
      api.assert(q('#poem-count').textContent === '3 of 5 poems', 'Filtered count missing');
      for (let i=0; i<baseline.length; i++) for (let j=0; j<2; j++) {
        assert(Math.abs(baseline[i][j]-filtered[i][j])<1, 'Toolbar moved when count expanded');
      }
      api.click('#reset-results');
      const restored = snapshot();
      for (let i=0; i<baseline.length; i++) for (let j=0; j<2; j++) {
        assert(Math.abs(baseline[i][j]-restored[i][j])<1, 'Toolbar moved after reset');
      }
    },
    expectMissingPhoto() {
      const photo=q('#reading-photo'); photo.loading='eager'; photo.scrollIntoView();
      assert(photo.naturalWidth===0,'Expected missing photograph');
    },
    expectResetAndEmpty() {
      api.click('#reset-results');
      assert(q('#poem-count').textContent==='5 poems','Reset failed');
      api.type('Fallen');
      const top=q('#poem-count').getBoundingClientRect().top;
      const search=q('#poem-search');search.value='unmatched title';search.dispatchEvent(new Event('input'));
      assert(q('#poem-sort-control').hidden,'Empty results show sort');
      assert(Math.abs(q('#poem-count').getBoundingClientRect().top-top)<1,'Empty count moved');
    },
    failFirstAssets() {
      const original=Comment.prototype.before, seen=new Set();
      Comment.prototype.before=function(node){
        if (!node.src && !node.href) return original.call(this,node);
        const path=(node.src||node.href).split('?')[0];
        if(!seen.has(path)){seen.add(path);if(node.src)node.src='missing.js';else node.href='missing.css'}
        return original.call(this,node);
      };
    },
    failFirstLoader() {
      const append=document.head.append.bind(document.head);let failed=false;
      document.head.append=node=>{
        if(node.src?.includes('page-load.js')&&!failed){failed=true;node.src='missing-loader.js'}
        return append(node);
      };
    },
    failLibraryEntry(count) {
      const original=Comment.prototype.before;let failures=0;
      Comment.prototype.before=function(node){
        if(node.src?.includes('poetry.js')&&failures++<count)node.src='missing-entry.js';
        return original.call(this,node);
      };
    },
    expectLoading() {
      assert(getComputedStyle(q('main')).visibility==='hidden','Partial content visible');
      assert(document.elementFromPoint(20,20)?.id==='page-loader','Spinner not blocking clicks');
    },
    retry() {
      assert(!q('#page-loader div').hidden,'Retry unavailable');api.click('#page-loader button');
    }
  };
  const plan=definition.setup(api, index) || {};
  addEventListener('DOMContentLoaded',()=>{
    if(plan.loading) setTimeout(()=>api.expectLoading(),400);
    if(plan.retry) setTimeout(()=>api.retry(),11000);
    setTimeout(async ()=>{
      const readyDeadline = performance.now() + 15000;
      while (q('#page-loader') && performance.now() < readyDeadline) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      assert(!q('#page-loader') && getComputedStyle(q('main')).visibility==='visible','Page failed to recover');
      await step.run(api);
      report(index===definition.steps.length-1?'PASS complete':'PASS');
    },plan.delay||1200);
  });
})();
