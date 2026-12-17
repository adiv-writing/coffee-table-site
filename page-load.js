(() => {
  if (window.retryResource) return;
  const loader = document.getElementById('page-loader');
  const retryButton = loader?.querySelector('button');
  const waiting = new Set();

  function retryNow() {
    for (const resume of [...waiting]) resume();
  }

  // Each failed request backs off independently. Successful scripts never run twice.
  async function retryResource(task) {
    for (let attempt = 0; ; attempt++) {
      try {
        return await task(attempt);
      } catch (error) {
        console.warn('Waiting to retry', error);
        await new Promise(resolve => {
          function resume() {
            clearTimeout(timer);
            waiting.delete(resume);
            resolve();
          }
          const timer = setTimeout(resume, Math.min(15000, 1000 * 2 ** attempt));
          waiting.add(resume);
        });
      }
    }
  }
  window.retryResource = retryResource;
  if (retryButton) retryButton.onclick = () => {
    if (waiting.size) retryNow();
    else location.reload();
  };
  // Section requests may still be retrying after the main loader disappears.
  window.addEventListener('online', retryNow);
  document.querySelector('#ink-retry')?.addEventListener('click', retryNow);

  function resourceURL(path, attempt) {
    const url = new URL(path, document.baseURI);
    if (attempt) url.searchParams.set('retry', String(Date.now()));
    return url.href;
  }

  function loadAsset(asset) {
    const css = asset.tagName === 'LINK';
    const path = asset.getAttribute(css ? 'href' : 'src');
    // Keep stylesheet precedence stable even if an earlier file needs a retry.
    const slot = document.createComment(path);
    document.head.append(slot);
    return retryResource(attempt => new Promise((resolve, reject) => {
      const node = document.createElement(css ? 'link' : 'script');
      let timer;
      node.onload = () => {
        clearTimeout(timer);
        slot.remove();
        resolve();
      };
      node.onerror = () => {
        clearTimeout(timer);
        node.remove();
        reject(new Error(path));
      };
      if (css) {
        timer = setTimeout(node.onerror, 20000);
        node.rel = 'stylesheet';
        node.href = resourceURL(path, attempt);
      } else {
        node.src = resourceURL(path, attempt);
      }
      slot.before(node);
    }));
  }

  function loadImage(image) {
    const path = image.src;
    return retryResource(attempt => new Promise((resolve, reject) => {
      function check() {
        clearTimeout(timer);
        image.removeEventListener('load', check);
        image.removeEventListener('error', check);
        if (image.complete && image.naturalWidth) resolve(image);
        else reject(new Error(path));
      }
      const timer = setTimeout(check, 20000);
      image.addEventListener('load', check);
      image.addEventListener('error', check);
      if (attempt) image.src = resourceURL(path, attempt);
      else if (image.complete) check();
    }));
  }
  window.loadImageWithRetry = loadImage;

  async function loadFonts() {
    if (!document.fonts || location.protocol === 'file:') return;
    // Retry failed local font faces with a fresh URL. Unused language subsets stay unloaded.
    const rules = [...document.styleSheets].filter(sheet => sheet.href?.startsWith(location.origin + '/'))
      .flatMap(sheet => [...sheet.cssRules])
      .filter(rule => rule.type === CSSRule.FONT_FACE_RULE);
    await Promise.all(rules.map(async rule => {
      const style = rule.style;
      if (!/U\+0+-0*FF\b/i.test(style.getPropertyValue('unicode-range'))) return;
      const descriptor = style.fontStyle + ' 16px ' + style.fontFamily;
      const path = style.getPropertyValue('src').match(/url\(["']?([^"')]+)/)?.[1];
      await retryResource(async attempt => {
        if (attempt && path) style.setProperty('src', 'url("' + resourceURL(path, attempt) + '")');
        await document.fonts.load(descriptor, 'Coffee Table');
      });
    }));
  }

  async function start() {
    const assets = document.getElementById('page-assets').content;
    const scripts = [...assets.querySelectorAll('script:not([data-optional], [data-entry])')];
    const entry = assets.querySelector('script[data-entry]');
    const styles = Promise.all([...assets.querySelectorAll('link')].map(loadAsset));
    const fonts = styles.then(loadFonts);
    const images = Promise.all([...document.querySelectorAll('.coffee-drawing img')].map(loadImage));

    await Promise.all([styles, ...scripts.map(loadAsset)]);
    await loadAsset(entry);
    await fonts;
    await images;
    // A loaded script can still fail during initialization. Keep Retry available.
    if ((document.body.classList.contains('poetry-page') && !window.libraryReady) ||
        (document.getElementById('reading-catalog') && !window.readingNavigationReady)) {
      loader.firstElementChild.hidden = false;
      return;
    }
    document.documentElement.classList.remove('js-loading');
    clearTimeout(loader.messageTimer);
    loader.remove();
    // The browser may follow a homepage fragment before styles and fonts load.
    const section = document.querySelector('#subscribe:target, #contact:target');
    if (section) {
      await document.fonts.ready;
      function alignSection() {
        if (!section.matches(':target')) return;
        window.updateHeaderHeight();
        const header = document.querySelector('.site-header').getBoundingClientRect();
        const top = window.scrollY + section.getBoundingClientRect().top - header.height;
        window.scrollTo({top: Math.ceil(top), behavior: 'instant'});
      }
      alignSection();
      requestAnimationFrame(alignSection);
    }
    const decoration = assets.querySelector('script[data-optional]');
    if (decoration) {
      const script = document.createElement('script');
      script.src = decoration.getAttribute('src');
      document.head.append(script);
    }
  }

  const startWithRecovery = () => {
    start().catch(error => {
      console.error('Unable to initialize the page', error);
      loader.firstElementChild.hidden = false;
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startWithRecovery, { once: true });
  } else {
    startWithRecovery();
  }
})();
