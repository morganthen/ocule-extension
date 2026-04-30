export type SiteOverrideResult = {
  title: string;
  text: string;
  truncated: boolean;
};

type Rule = () => {
  contentEl: HTMLElement | null;
  titleEl: HTMLElement | null;
  hasMore: boolean;
};

const SITE_OVERRIDES: Record<string, Rule> = {
  "fanfiction.net": () => ({
    contentEl: document.querySelector<HTMLElement>("#storytext, .storytext"),
    titleEl: document.querySelector<HTMLElement>(
      "#profile_top b.xcontrast_txt",
    ),
    hasMore: false,
  }),

  "archiveofourown.org": () => ({
    contentEl: document.querySelector<HTMLElement>("#chapters"),
    titleEl: document.querySelector<HTMLElement>("h2.title.heading"),
    hasMore: false,
  }),

  "literotica.com": () => ({
    contentEl: document.querySelector<HTMLElement>(
      '[itemprop="articleBody"], .aa_ht, #article_body',
    ),
    titleEl: document.querySelector<HTMLElement>(
      '[aria-current="location"] [itemprop="name"], h1.j_bm, .panel h1',
    ),
    hasMore: !!document.querySelector('a[title="Next Page"], a.l_bJ'),
  }),
  "royalroad.com": () => ({
    contentEl: document.querySelector<HTMLElement>(".chapter-content"),
    titleEl: document.querySelector<HTMLElement>(
      ".fic-header h1, h1.font-white",
    ),
    hasMore: false,
  }),

  "wattpad.com": () => ({
    contentEl: document.querySelector<HTMLElement>(
      ".page-pane pre, .story-text",
    ),
    titleEl: document.querySelector<HTMLElement>(".story-info__title, h1"),
    hasMore: !!document.querySelector('.next-part, [data-testid="next-part"]'),
  }),

  "scribblehub.com": () => ({
    contentEl: document.querySelector<HTMLElement>("#chp_raw, .chp_raw"),
    titleEl: document.querySelector<HTMLElement>(".chapter-title"),
    hasMore: false,
  }),
};

export function extractWithOverride(): SiteOverrideResult | null {
  const host = window.location.hostname.replace(/^www\./, "");

  for (const domain in SITE_OVERRIDES) {
    if (host === domain || host.endsWith("." + domain)) {
      const rule = SITE_OVERRIDES[domain]();
      if (rule.contentEl && rule.contentEl.innerText.trim().length > 100) {
        return {
          title: rule.titleEl ? rule.titleEl.innerText.trim() : document.title,
          text: rule.contentEl.innerText.trim(),
          truncated: !!rule.hasMore,
        };
      }
    }
  }
  return null;
}
