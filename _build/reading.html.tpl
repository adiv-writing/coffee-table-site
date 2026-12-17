  <script type="application/json" id="reading-catalog" data-current="{{currentUrl}}">{{catalog}}</script>
  <main id="main" class="shell reading-page">
    <article id="reading-entry">
      <header class="reading-heading">
        <a class="reading-back" href="poetry.html" aria-label="Back to the poetry library">
          <span aria-hidden="true">←</span><span class="reading-back-tooltip" aria-hidden="true">Back to Library</span>
        </a>
        <h1 id="reading-title">{{title}}</h1>
        <div class="reading-publication">
          <span class="reading-publication-item"><span>Coffee Table</span><span aria-hidden="true">|</span><time id="reading-date" datetime="{{date}}">{{dateLabel}}</time></span>
          <span class="reading-publication-item">
            <span class="reading-magazine-divider" aria-hidden="true">|</span>
            {{publication}}
          </span>
        </div>
      </header>
      <div id="reading-content" class="reading-content">
        {{content}}
      </div>
      <section id="reading-behind-scenes" class="reading-behind-scenes" aria-labelledby="reading-behind-title"{{hideInk}}>
        <h2 id="reading-behind-title">Inside the Ink</h2>
        <div class="reading-behind-grid">
          <div id="reading-gallery"{{hideGallery}}>
            <div id="ink-loader" hidden>
              <span role="status" aria-label="Loading photographs"></span>
              <button id="ink-retry" type="button" hidden>Retry</button>
            </div>
            <figure>
              <div class="reading-photo-frame">
                {{photos}}
                <button id="reading-prev" type="button" aria-label="Previous image" disabled>←</button>
                <button id="reading-next" type="button" aria-label="Next image" disabled>→</button>
              </div>
              <div id="reading-dots" role="group" aria-label="Choose a photograph" hidden></div>
              <figcaption id="reading-caption" hidden></figcaption>
            </figure>
          </div>
          <div id="reading-context"{{hideNotes}}>
            <div id="reading-overview">{{notes}}</div>
          </div>
        </div>
      </section>
      <a class="reading-subscribe" href="index.html#subscribe">Subscribe to Coffee Table Monthly <span aria-hidden="true">→</span></a>
      <nav class="reading-pagination" aria-label="Poems by publication date">
        <a id="previous-poem" aria-label="Previous poem" {{previous}}>‹</a>
        <span id="poem-position">{{position}}</span>
        <a id="next-poem" aria-label="Next poem" {{next}}>›</a>
      </nav>
    </article>
  </main>
</body>
</html>
