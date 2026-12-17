  <main id="main" class="shell poetry-library">
    <h1>Welcome to the Library</h1>
    <p class="poetry-intro">Published poems can be read here.</p>
    <div class="poetry-filters" hidden>
      <div class="poetry-search"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m13 13 6 6"/></svg><label class="visually-hidden" for="poem-search">Search poems by title or magazine</label><input id="poem-search" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="search-history" aria-expanded="false" placeholder="Search poems by title or magazine">
        <button id="clear-search" type="button" aria-label="Clear search" hidden>×</button>
        <ul id="search-history" role="listbox" aria-label="Recent searches" hidden></ul>
      </div>
      <button id="toggle-filters" aria-label="Filters" type="button" aria-expanded="false" aria-controls="filter-options">
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M1 3h18M1 10h18M1 17h18M6 0v6m8 1v6m-8 1v6"/>
        </svg>
      </button>
      <div class="poetry-filter-selects" id="filter-options">
        <label class="poetry-select"><span class="filter-label" aria-hidden="true">Status</span><span class="visually-hidden">Publication status</span>
          <select id="poem-status"><option value="">All Poems</option><option>Published</option><option>Upcoming</option></select>
        </label>
        <label class="poetry-select"><span class="filter-label" aria-hidden="true">Theme</span><span class="visually-hidden">Theme</span>
          <select id="theme"><option value="">All Themes</option></select>
        </label>
        <label class="poetry-select"><span class="filter-label" aria-hidden="true">Year</span><span class="visually-hidden">Publication year</span>
          <select id="publication-year"><option value="">All Years</option></select>
        </label>
      </div>
      <div class="poetry-results-heading">
        <div class="result-count-slot">
        <div class="result-summary">
          <p id="poem-count" role="status">{{count}}</p>
          <button id="reset-results" type="button" aria-label="Clear search and filters" aria-describedby="clear-filter-tooltip" hidden>×</button>
          <span id="clear-filter-tooltip" class="clear-filter-tooltip" role="tooltip" hidden>Clear filters</span>
        </div>
        </div>
        <div id="poem-sort-control" hidden>
          <label><span class="sort-label">Sort by</span>
            <span class="poetry-select"><select id="poem-sort"><option value="status" selected>Status</option><option value="date">Date</option><option value="title">Title</option></select></span>
          </label>
          <button id="flip-poem-sort" type="button" data-direction="ascending" aria-label="Switch to descending sort">
            <span aria-hidden="true">↑</span><span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </div>
    <div class="poetry-layout">
      <section id="poem-results" aria-label="Poem results">
        <ul id="poem-list">
{{rows}}
        </ul>
      </section>
      <section id="poem-detail" aria-labelledby="poem-detail-title" tabindex="-1" hidden>
        <h2 id="poem-detail-title"></h2>
        <p class="poem-publication">
          <cite id="poem-journal"></cite>
          <time id="poem-date"></time>
        </p>
        <ul id="poem-themes" aria-label="Themes" hidden></ul>
        <div id="poem-note" class="poem-extra" hidden><h3>Author’s note</h3><p></p></div>
        <a id="poem-read-more" class="button" hidden>Read Poem <span aria-hidden="true">→</span></a>
      </section>
    </div>
  </main>
</body>
</html>
