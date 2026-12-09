const PROTECTED_BLOCK_REGEX = /<(pre|code|script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi;
const ANCHOR_TAG_REGEX = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
const HREF_ATTR_REGEX = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const CLASS_ATTR_REGEX = /\s+\bclass\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const FORMATTED_ATTR_REGEX = /\bdata-github-formatted\s*=\s*(?:"true"|'true'|true)/i;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function transformAnchorSegment(segment: string): string {
  return segment.replace(ANCHOR_TAG_REGEX, (fullMatch, rawAttrs: string) => {
    if (FORMATTED_ATTR_REGEX.test(rawAttrs)) {
      return fullMatch;
    }

    const hrefMatch = rawAttrs.match(HREF_ATTR_REGEX);
    if (!hrefMatch) {
      return fullMatch;
    }

    const rawHref = hrefMatch[1] ?? hrefMatch[2] ?? "";
    const decodedHref = decodeHtmlEntities(rawHref).trim();
    if (!decodedHref || !decodedHref.startsWith("http")) {
      return fullMatch;
    }

    try {
      const url = new URL(decodedHref);
      if (url.hostname !== "github.com") {
        return fullMatch;
      }

      const pathSegments = url.pathname.split("/").filter(Boolean);
      const isProfile = pathSegments.length === 1;
      const isRepo = pathSegments.length === 2;
      const hasCustomIcon = Boolean(url.hash && url.hash.startsWith("#icon-"));

      // Exact matching rule:
      // - github.com/username (Profile)
      // - github.com/username or github.com/username/repo with #icon-... hash
      if (!(isProfile || ((isProfile || isRepo) && hasCustomIcon))) {
        return fullMatch;
      }

      const username = pathSegments[0];
      const repo = pathSegments.length === 2 ? pathSegments[1] : null;
      const linkText = repo ? repo : username;

      let avatarUrl = `https://avatars.githubusercontent.com/${username}`;
      let isCustomIcon = false;

      if (hasCustomIcon) {
        const iconParam = url.hash.replace("#icon-", "");
        let prefix = "skill-icons";
        let name = iconParam;

        if (iconParam.includes(":")) {
          const parts = iconParam.split(":");
          prefix = parts[0];
          name = parts[1];
        }

        avatarUrl = `https://api.iconify.design/${prefix}/${name}.svg`;
        isCustomIcon = true;
      }

      // Remove the hash from href so the browser doesn't try to scroll on click
      let finalHref = decodedHref;
      if (url.hash) {
        const cleanUrl = new URL(decodedHref);
        cleanUrl.hash = "";
        finalHref = cleanUrl.toString();
      }

      // Preserve existing attributes (target, rel, etc.), drop old class, update href, and mark formatted
      let cleanedAttrs = rawAttrs.replace(CLASS_ATTR_REGEX, "");
      cleanedAttrs = cleanedAttrs.replace(HREF_ATTR_REGEX, `href="${escapeAttr(finalHref)}"`);

      const innerMarkup = `<img src="${escapeAttr(avatarUrl)}" alt="${escapeAttr(linkText)}" data-github-custom-icon="${
        isCustomIcon ? "true" : "false"
      }" referrerpolicy="no-referrer" crossorigin="anonymous" decoding="async" /><span>${escapeHtml(linkText)}</span>`;

      return `<a${cleanedAttrs} data-github-formatted="true">${innerMarkup}</a>`;
    } catch {
      return fullMatch;
    }
  });
}

/**
 * Pure SSR-safe HTML transformer that converts eligible GitHub profile/repo links
 * into pill badges (`data-github-formatted="true"`) synchronously during both
 * server-side rendering and client rendering — eliminating any flash of plain text
 * on page refresh or re-render.
 *
 * Styling is centralized in `globals.css` via `a[data-github-formatted="true"]`.
 */
export function formatGithubLinksHtml(html: string): string {
  if (!html || !html.includes("github.com")) {
    return html;
  }

  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  PROTECTED_BLOCK_REGEX.lastIndex = 0;
  while ((match = PROTECTED_BLOCK_REGEX.exec(html)) !== null) {
    if (match.index > lastIndex) {
      result += transformAnchorSegment(html.slice(lastIndex, match.index));
    }
    result += match[0];
    lastIndex = PROTECTED_BLOCK_REGEX.lastIndex;
  }

  if (lastIndex < html.length) {
    result += transformAnchorSegment(html.slice(lastIndex));
  }

  return result;
}
