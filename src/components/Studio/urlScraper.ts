/**
 * URL-to-Video Scraper — Fetches a URL and extracts metadata for video generation.
 * Uses a CORS proxy for cross-origin requests in browser mode.
 * Extracts: title, description, OG image, favicon, theme color, key content.
 */

export interface ScrapedPageData {
  url: string;
  title: string;
  description: string;
  ogImage: string;
  favicon: string;
  themeColor: string;
  siteName: string;
  headings: string[];
  features: string[];
  domain: string;
}

const CORS_PROXIES = [
  "https://api.allorigins.win/raw?url=",
  "https://corsproxy.io/?",
];

/**
 * Fetch a URL through a CORS proxy and extract page metadata.
 */
export async function scrapeUrl(url: string): Promise<ScrapedPageData> {
  // Normalize URL
  if (!url.startsWith("http")) url = "https://" + url;

  const domain = new URL(url).hostname.replace("www.", "");
  let html = "";

  // Try fetching through CORS proxies
  for (const proxy of CORS_PROXIES) {
    try {
      const res = await fetch(proxy + encodeURIComponent(url), {
        headers: { "Accept": "text/html" },
      });
      if (res.ok) {
        html = await res.text();
        break;
      }
    } catch {
      continue;
    }
  }

  // Fallback: try direct fetch (works for same-origin or CORS-enabled sites)
  if (!html) {
    try {
      const res = await fetch(url);
      html = await res.text();
    } catch {
      // Return minimal data with just the domain
      return {
        url,
        title: domain,
        description: `Visit ${domain}`,
        ogImage: "",
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
        themeColor: "#0078d4",
        siteName: domain,
        headings: [],
        features: [],
        domain,
      };
    }
  }

  // Parse the HTML
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Extract meta tags
  const getMeta = (name: string): string => {
    const el =
      doc.querySelector(`meta[property="${name}"]`) ||
      doc.querySelector(`meta[name="${name}"]`);
    return el?.getAttribute("content") || "";
  };

  const title =
    getMeta("og:title") ||
    doc.querySelector("title")?.textContent?.trim() ||
    domain;

  const description =
    getMeta("og:description") ||
    getMeta("description") ||
    "";

  const ogImage =
    getMeta("og:image") ||
    getMeta("twitter:image") ||
    "";

  const siteName =
    getMeta("og:site_name") ||
    getMeta("application-name") ||
    domain;

  const themeColor =
    getMeta("theme-color") ||
    getMeta("msapplication-TileColor") ||
    "#0078d4";

  // Favicon
  const faviconEl = doc.querySelector('link[rel*="icon"]');
  const favicon = faviconEl?.getAttribute("href")
    ? new URL(faviconEl.getAttribute("href")!, url).href
    : `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

  // Extract headings (h1, h2)
  const headings: string[] = [];
  doc.querySelectorAll("h1, h2").forEach((el) => {
    const text = el.textContent?.trim();
    if (text && text.length > 3 && text.length < 120) {
      headings.push(text);
    }
  });

  // Extract feature-like content (short list items, bold text, etc.)
  const features: string[] = [];
  doc.querySelectorAll("li, strong, b").forEach((el) => {
    const text = el.textContent?.trim();
    if (text && text.length > 5 && text.length < 80 && features.length < 6) {
      // Avoid duplicates
      if (!features.some((f) => f === text)) {
        features.push(text);
      }
    }
  });

  return {
    url,
    title,
    description: description.slice(0, 200),
    ogImage: ogImage ? resolveUrl(ogImage, url) : "",
    favicon,
    themeColor: themeColor.startsWith("#") ? themeColor : "#0078d4",
    siteName,
    headings: headings.slice(0, 5),
    features: features.slice(0, 6),
    domain,
  };
}

function resolveUrl(relative: string, base: string): string {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
}
