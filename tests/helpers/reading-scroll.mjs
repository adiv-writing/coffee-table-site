export function readingScroll(name, width) {
  return {
    name, width, height: 340, hashless: true,
    start: 'poem-aster.html?theme=Romance&sort=title',
    setup(api, index) {
      api.index = index;
      api.maxScroll = 0;
      window.addEventListener('scroll', () => {
        api.maxScroll = Math.max(api.maxScroll, Math.abs(window.scrollY));
      });
      return {delay: 100};
    },
    steps: Array.from({length: 9}, (_, i) => ({
      name: 'visit-' + i,
      async run(api) {
        const {assert, q, index} = api;
        const second = index % 2 === 1;
        api.expectReading(second ? 2 : 1, second ? 'Fallen Angels' : 'Aster');
        assert(!location.hash && history.scrollRestoration === 'manual', 'Unexpected scroll restoration');
        assert(window.scrollY === 0, 'Poem opened partway down');
        // Start the observation period after the loader has finished, even on slow runs.
        await new Promise(resolve => setTimeout(resolve, 2200));
        assert(window.scrollY === 0 && api.maxScroll === 0, 'Page moved before input: ' + api.maxScroll);
        const line = q('#reading-content').getBoundingClientRect();
        const box = q('#reading-behind-scenes').getBoundingClientRect();
        assert(q('.reading-back').getBoundingClientRect().left === line.left, 'Back button shifted');
        assert(line.left === box.left && line.right === box.right, 'Divider width changed');
        if (index === 8) return;
        const link = q(second ? '#previous-poem' : '#next-poem');
        window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'});
        await new Promise(resolve => setTimeout(resolve, 100));
        assert(window.scrollY > 0 && link.getBoundingClientRect().bottom <= innerHeight,
          'Could not reach pagination at the bottom');
        window.frameElement.dataset.step = index + 1;
        link.click();
      }
    }))
  };
}
