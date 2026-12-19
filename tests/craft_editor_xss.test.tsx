import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SafeRichHtml, sanitizeRichHtml } from "../src/security/sanitizeHtml";

describe("CraftEditor DOMPurify anti-XSS sanitization", () => {
  it("strips dangerous scripts, iframes, event handlers, svg, and javascript URIs", () => {
    const payloads = [
      '<p>Aman</p><script>alert("xss")</script>',
      '<img src="x" onerror="alert(1)" />',
      '<a href="javascript:alert(1)">Klik</a>',
      '<iframe src="https://evil.test"></iframe>',
      '<svg onload="alert(1)"><script>alert(2)</script></svg>',
      '<p onclick="alert(1)" style="color:red">Teks</p>',
    ];

    for (const dirty of payloads) {
      const clean = sanitizeRichHtml(dirty);
      expect(clean).not.toMatch(/<script/i);
      expect(clean).not.toMatch(/<iframe/i);
      expect(clean).not.toMatch(/<svg/i);
      expect(clean).not.toMatch(/onerror\s*=/i);
      expect(clean).not.toMatch(/onload\s*=/i);
      expect(clean).not.toMatch(/onclick\s*=/i);
      expect(clean).not.toMatch(/javascript:/i);
    }
  });

  it("preserves safe formatting tags and forces rel=noopener noreferrer on links", () => {
    const dirty =
      '<h2>Resep Brownies</h2><p>Panggang <strong>30 menit</strong>.</p><ul><li>DCC</li></ul><a href="https://craftelist.id">Panduan</a>';
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain("<h2>Resep Brownies</h2>");
    expect(clean).toContain("<strong>30 menit</strong>");
    expect(clean).toContain("<li>DCC</li>");
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain('target="_blank"');
  });

  it("renders SafeRichHtml cleanly and handles empty input", () => {
    const { container } = render(<SafeRichHtml html="<p>Halo</p><script>bad()</script>" />);
    expect(container.innerHTML).toContain("<p>Halo</p>");
    expect(container.innerHTML).not.toContain("<script");

    const empty = render(<SafeRichHtml html="" fallback={<span>Kosong</span>} />);
    expect(empty.getByText("Kosong")).toBeInTheDocument();
  });
});
