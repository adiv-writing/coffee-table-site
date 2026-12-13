// Keep the deadline in each document so a stalled script cannot hide the page forever.
window.addEventListener('load', async () => {
  const root = document.documentElement;
  try {
    await window.pageContentReady;
    // The poem may add images and start font loads after the window load event.
    const pendingImages = Array.from(document.images)
      .filter(image => !image.complete && image.loading !== 'lazy')
      .map(image => new Promise(resolve => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      }));
    await Promise.allSettled([...pendingImages, document.fonts.ready]);
  } finally {
    clearTimeout(window.loadingDeadline);
    root.classList.remove('js-loading');
  }
}, { once: true });
