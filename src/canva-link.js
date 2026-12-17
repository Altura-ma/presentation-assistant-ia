export function canvaDesignUrl(value) {
  let url;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.protocol !== 'https:' || !['www.canva.com', 'canva.com'].includes(url.hostname)
    || url.port || url.username || url.password) return null;
  const match = url.pathname.match(/^\/design\/(D[a-zA-Z0-9_-]+)(?:\/([a-zA-Z0-9_-]+))?(?:\/(?:edit|view|present))?\/?$/);
  if (!match) return null;
  const token = ['edit', 'view', 'present'].includes(match[2]) ? '' : match[2];
  return `https://www.canva.com/design/${match[1]}${token ? `/${token}` : ''}/edit`;
}
