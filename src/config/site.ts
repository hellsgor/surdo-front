export function siteUrl(path: string) {
  const origin =
    process.env.SITE_URL ??
    (process.env.NODE_ENV !== 'production'
      ? 'http://localhost:3000'
      : undefined);
  if (!origin) throw new Error('Missing env variable: SITE_URL');
  return new URL(path, origin).href;
}
