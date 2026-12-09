// Image paths from the DB start with "/", which breaks when the app is
// served from a sub-path such as /kubreshwar-dairy/ on GitHub Pages.
export function assetUrl(url) {
  if (!url || /^(https?:)?\/\//.test(url) || url.startsWith('data:')) return url;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${url.replace(/^\//, '')}`;
}
