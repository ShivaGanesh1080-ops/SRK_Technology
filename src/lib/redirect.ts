export function sanitizeRedirectPath(raw: string | null | undefined, fallback = "/student"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  // Allow only relative same-origin paths starting with '/' and not '//' or '/\'
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}
