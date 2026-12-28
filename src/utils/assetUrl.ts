/**
 * Resolves static files in `public/` cleanly across localhost, root domains,
 * and GitHub Pages project subpaths (e.g. `https://user.github.io/repo/`).
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
