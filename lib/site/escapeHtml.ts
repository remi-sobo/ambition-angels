/**
 * Escape a value for an HTML email body or attribute. Every email builder that
 * places model output or visitor input into HTML runs it through this first
 * (specs/ai-output-checks.md).
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
