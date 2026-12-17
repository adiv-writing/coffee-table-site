document.getElementById('year').textContent = String(new Date().getFullYear());

const svgNamespace = 'http://www.w3.org/2000/svg';
const writingScene = document.querySelector('.handwriting-scene');
const font = window.handwritingFont;
const phrases = (window.writingPhrases || []).filter(phrase => typeof phrase === 'string' && phrase.trim());
const phrase = phrases.length ? phrases[Math.floor(Math.random() * phrases.length)] : "I've broken many pens, but I've never thrown one away.";
// Use the same stroke for typographic apostrophes while preserving the visible copy.
const characters = Array.from(phrase.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'));
if (writingScene) {
  writingScene.querySelector('.handwritten').setAttribute('aria-label', phrase);
  writingScene.querySelector('.written-line').textContent = phrase;
}
if (writingScene && font && characters.every(character => font[character])) {
  let x = 10;
  const glyphs = characters.map(character => {
    const glyph = {x, character, advance:font[character].advance, contours:font[character].contours};
    x += font[character].advance;
    return glyph;
  });
  const artwork = {width:x + 30, height:155, glyphs};
  const paragraph = writingScene.querySelector('.handwritten');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.classList.add('traced-handwriting');
  svg.setAttribute('viewBox', `10 0 ${artwork.width - 10} ${artwork.height}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  paragraph.appendChild(svg);
  // Keep the large letter size. Longer phrases wrap instead of shrinking.
  function fitWriting() {
    const scale = 0.506;
    const available = Math.max(240, document.documentElement.clientWidth - 40);
    const lineLimit = available / scale - 20;
    const lines = [];
    let cursor = 0, row = 0, index = 0;
    for (const word of characters.join('').match(/\s+|\S+/g)) {
      const wordGlyphs = glyphs.slice(index, index + Array.from(word).length);
      const wordWidth = wordGlyphs.reduce((sum, glyph) => sum + glyph.advance, 0);
      if (word.trim() && cursor && cursor + wordWidth > lineLimit) {
        row += 1;
        cursor = 0;
      }
      for (const glyph of wordGlyphs) {
        glyph.row = row;
        glyph.x = cursor;
        // Spaces affect wrapping, but only visible strokes determine alignment.
        if (glyph.bounds) {
          const line = lines[row] ??= {left: Infinity, right: -Infinity};
          const left = cursor + glyph.bounds.x;
          line.left = Math.min(line.left, left);
          line.right = Math.max(line.right, left + glyph.bounds.width);
        }
        if (cursor || word.trim()) cursor += glyph.advance;
      }
      index += wordGlyphs.length;
    }
    const widest = Math.max(...lines.map(line => line.right - line.left));
    for (const glyph of glyphs) {
      if (!glyph.bounds) continue;
      const line = lines[glyph.row];
      const x = 10 + glyph.x + (widest - line.left - line.right) / 2;
      glyph.node.setAttribute('transform', `translate(${x} ${glyph.row * 140})`);
    }
    svg.setAttribute('viewBox', `0 0 ${widest + 20} ${155 + row * 140}`);
    paragraph.style.width = `${available}px`;
    svg.style.width = `${(widest + 20) * scale}px`;
    svg.style.maxWidth = 'none';
  }
  const strokes = [];
  let totalLength = 0;
  let frame, completionTimer;
  artwork.glyphs.forEach(glyph => {
    glyph.node = document.createElementNS(svgNamespace, 'g');
    svg.appendChild(glyph.node);
    glyph.contours.forEach(contour => {
      const path = document.createElementNS(svgNamespace, 'path');
      path.setAttribute('d', contour);
      path.setAttribute('class', 'letter-trace');
      glyph.node.appendChild(path);
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length} ${length}`;
      strokes.push({path, length, start:totalLength});
      totalLength += length;
    });
  });
  // Measure each distinct letter once, before animation or resizing.
  const bounds = new Map();
  for (const glyph of glyphs) {
    if (!glyph.contours.length) continue;
    if (!bounds.has(glyph.character)) bounds.set(glyph.character, glyph.node.getBBox());
    glyph.bounds = bounds.get(glyph.character);
  }
  fitWriting();
  window.addEventListener('resize', fitWriting);
  writingScene.classList.add('has-tracing');
  let nextStroke = 0;
  let activeStroke;
  function finishWriting() {
    cancelAnimationFrame(frame);
    clearTimeout(completionTimer);
    if (activeStroke) activeStroke.path.style.strokeDashoffset = 0;
    activeStroke = null;
    svg.classList.remove('is-writing');
  }
  function write() {
    if (preference.matches) return;
    // Rounded dash caps can leave dots on strokes the pen hasn't reached yet.
    svg.classList.add('is-writing');
    let start;
    const duration = Math.max(4200, Math.min(8000, characters.length * 140)) / 1.2;
    completionTimer = setTimeout(finishWriting, duration + 700);
    function draw(now) {
      if (start === undefined) {
        start = now + 200;
        clearTimeout(completionTimer);
        completionTimer = setTimeout(finishWriting, duration + 700);
      }
      const distance = Math.min(1, Math.max(0, now - start) / duration) * totalLength;
      while (nextStroke < strokes.length && distance > strokes[nextStroke].start) {
        if (activeStroke) activeStroke.path.style.strokeDashoffset = 0;
        activeStroke = strokes[nextStroke++];
        activeStroke.path.classList.add('started');
      }
      if (distance >= totalLength) {
        finishWriting();
        return;
      }
      if (activeStroke) {
        activeStroke.path.style.strokeDashoffset = activeStroke.length - (distance - activeStroke.start);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  preference.addEventListener('change', finishWriting);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finishWriting();
  });
  window.addEventListener('pagehide', finishWriting);
  // Start only once the page is ready and the tab is visible.
  const root = document.documentElement;
  const revealObserver = new MutationObserver(startWhenVisible);
  function startWhenVisible() {
    if (root.classList.contains('js-loading') || document.hidden) return;
    revealObserver.disconnect();
    document.removeEventListener('visibilitychange', startWhenVisible);
    write();
  }
  revealObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', startWhenVisible);
  startWhenVisible();
}

const signup = document.getElementById('subscribe-form');
const signupResult = document.getElementById('signup-result');
function showSignupSuccess() {
  signupResult.dataset.state = 'success';
  signupResult.textContent = 'Check your inbox. Please confirm your email address to complete your subscription.';
}

const subscription = new URLSearchParams(location.search).get('subscription');
if (subscription === 'pending') {
  showSignupSuccess();
} else if (subscription === 'confirmed') {
  signup.parentElement.hidden = true;
  document.getElementById('subscription-confirmed').hidden = false;
}

signup.addEventListener('input', () => { signupResult.textContent = ''; });
signup.addEventListener('invalid', () => {
  signupResult.dataset.state = 'error';
  signupResult.textContent = 'Please enter a valid email address.';
}, true);
signup.addEventListener('submit', async event => {
  event.preventDefault();
  const button = signup.querySelector('button');
  const email = signup.elements.email_address;
  if (button.disabled) return;
  button.disabled = true;
  email.readOnly = true;
  signupResult.textContent = '';
  signupResult.dataset.state = 'error';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(signup.action, {
      method: 'POST',
      headers: {Accept: 'application/json'},
      body: new FormData(signup),
      signal: controller.signal
    });
    const result = await response.json();
    // Kit also returns HTTP 200 for validation failures.
    if (!response.ok || result.status !== 'success') {
      if (result.status === 'quarantined' && result.url) {
        const url = new URL(result.url, signup.action);
        if (url.protocol === 'https:' && /(^|\.)(kit|convertkit)\.com$/.test(url.hostname)) {
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.setAttribute('aria-label', 'Continue to verification (opens in a new tab)');
          link.textContent = 'Continue to verification ↗';
          signupResult.append('Please verify your subscription to continue. ', link);
          return;
        }
      }
      signupResult.textContent = result.errors?.messages?.[0] ||
        'We couldn’t complete your signup. Please try again later.';
      return;
    }
    showSignupSuccess();
  } catch {
    signupResult.textContent = 'We couldn’t verify your signup. Check your inbox before trying again.';
  } finally {
    clearTimeout(timeout);
    email.readOnly = false;
    button.disabled = false;
  }
});

const copyEmail = document.getElementById('copy-email');
if (copyEmail && navigator.clipboard?.writeText) {
  const address = document.getElementById('direct-address');
  const feedback = document.getElementById('copy-result');
  let clearFeedback;
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    let duration = 900;
    try {
      await navigator.clipboard.writeText(address.textContent);
      feedback.textContent = 'Copied';
    } catch {
      feedback.textContent = 'Copy failed';
      duration = 4000;
    }
    clearTimeout(clearFeedback);
    clearFeedback = setTimeout(() => { feedback.textContent = ''; }, duration);
  });
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const result = document.getElementById('contact-result');
  let sending = false;
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    if (data.get('botcheck')) return;
    data.delete('redirect');
    sending = true;
    submitButton.disabled = true;
    contactForm.setAttribute('aria-busy', 'true');
    result.dataset.state = 'sending';
    result.textContent = 'Sending your message...';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify(Object.fromEntries(data)),
        signal: controller.signal
      });
      const payload = await response.json();
      if (!response.ok || payload.success !== true) {
        result.dataset.state = 'error';
        result.textContent = response.status === 429
          ? 'Too many attempts. Please wait a little before trying again.'
          : 'Your message could not be sent. Please try again.';
        return;
      }
      contactForm.reset();
      result.dataset.state = 'success';
      result.textContent = 'Thank you! Your message has been sent.';
    } catch {
      result.dataset.state = 'error';
      result.textContent = 'Unable to send your message. Please check your connection and try again.';
    } finally {
      clearTimeout(timeout);
      sending = false;
      submitButton.disabled = false;
      contactForm.removeAttribute('aria-busy');
    }
  });
}
