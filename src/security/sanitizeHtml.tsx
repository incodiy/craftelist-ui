import DOMPurify from "dompurify";
import type { ReactNode } from "react";

const ALLOWED_TAGS = [
  "p", "br", "strong", "b", "em", "i", "u", "s",
  "h1", "h2", "h3", "h4", "ul", "ol", "li", "blockquote",
  "code", "pre", "a", "table", "thead", "tbody", "tr", "th", "td", "hr",
];
const ALLOWED_ATTR = ["href", "target", "rel", "title", "colspan", "rowspan"];
const SAFE_URI_REGEXP = /^(?:https?:|mailto:|tel:|\/|#)/i;

/**
 * Sanitizes rich HTML strictly on the client, paired with Rust `ammonia` on write (ADR-019).
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
  if (!dirtyHtml) {
    return "";
  }
  if (!DOMPurify.isSupported) {
    return dirtyHtml.replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"));
  }
  const clean = DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: SAFE_URI_REGEXP,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "svg", "math", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "style"],
  });

  if (typeof DOMParser === "undefined") {
    return clean;
  }
  const doc = new DOMParser().parseFromString(clean, "text/html");
  doc.querySelectorAll("a[href]").forEach((anchor) => {
    anchor.setAttribute("rel", "noopener noreferrer");
    if (anchor.getAttribute("href")?.startsWith("http")) {
      anchor.setAttribute("target", "_blank");
    }
  });
  return doc.body.innerHTML;
}

export interface SafeRichHtmlProps {
  html: string;
  className?: string;
  fallback?: ReactNode;
}

export function SafeRichHtml({ html, className, fallback = null }: SafeRichHtmlProps) {
  const sanitized = sanitizeRichHtml(html);
  if (!sanitized) {
    return <>{fallback}</>;
  }
  return <div className={className} dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
