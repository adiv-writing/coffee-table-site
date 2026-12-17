// Both pages use the same filters and ordering. Keep unrelated URL parameters intact.
const libraryContext = (() => {
  const keys = ['q', 'status', 'theme', 'year', 'sort', 'order'];
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    status: params.get('status') || '',
    theme: params.get('theme') || '',
    year: params.get('year') || '',
    sort: params.get('sort') || '',
    order: params.get('order') || ''
  };
  if (!['status', 'date', 'title'].includes(state.sort)) state.sort = 'status';

  function url(path, context) {
    const target = new URL(path, location.href);
    for (const key of keys) {
      const value = context[key];
      if (!value || (key === 'sort' && value === 'status')) target.searchParams.delete(key);
      else target.searchParams.set(key, value);
    }
    return target.href;
  }

  function matches(poem, {q, status, theme, year}) {
    const query = q.trim().toLowerCase();
    return (!status || poem.status === status)
      && (!theme || poem.tags.includes(theme))
      && (!year || poem.publicationDate.startsWith(year))
      && (poem.title.toLowerCase().includes(query) || poem.magazine.toLowerCase().includes(query));
  }

  function compare({sort, order}) {
    const direction = order === 'desc' ? -1 : 1;
    return (a, b) => {
      const date = a.publicationDate.localeCompare(b.publicationDate);
      if (sort === 'date') return direction * date;
      return direction * a[sort].localeCompare(b[sort], 'en') || -date;
    };
  }
  return {state, url, matches, compare};
})();
