// Both pages use the same filters and ordering. Keep unrelated URL parameters intact.
const libraryContext = (() => {
  const keys = ['q', 'status', 'theme', 'year', 'sort', 'order'];
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    status: params.getAll('status').filter(Boolean),
    theme: params.getAll('theme').filter(Boolean),
    year: params.getAll('year').filter(Boolean),
    sort: params.get('sort') || '',
    order: params.get('order') || ''
  };
  if (!['status', 'date', 'title'].includes(state.sort)) state.sort = 'status';

  function url(path, context) {
    const target = new URL(path, location.href);
    for (const key of keys) {
      const value = context[key];
      target.searchParams.delete(key);
      if (Array.isArray(value)) value.forEach(item => target.searchParams.append(key, item));
      else if (value && !(key === 'sort' && value === 'status')) target.searchParams.set(key, value);
    }
    return target.href;
  }

  function matches(poem, {q, status, theme, year}) {
    const query = q.trim().toLowerCase();
    return (!status.length || status.includes(poem.status))
      && (!theme.length || theme.some(tag => poem.tags.includes(tag)))
      && (!year.length || year.some(value => poem.publicationDate.startsWith(value)))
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
