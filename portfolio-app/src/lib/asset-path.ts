const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/**
 * Prefixes root-relative static asset paths with NEXT_PUBLIC_BASE_PATH
 * when exported under a GitHub Pages subpath (e.g. /Video_Editor_Portfolio).
 */
export function withBasePath(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (
    /^(?:https?:)?\/\//.test(assetPath) ||
    assetPath.startsWith("data:") ||
    assetPath.startsWith("blob:")
  ) {
    return assetPath;
  }
  if (!BASE_PATH) return assetPath;
  if (assetPath === BASE_PATH || assetPath.startsWith(`${BASE_PATH}/`)) {
    return assetPath;
  }
  const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${BASE_PATH}${normalized}`;
}
