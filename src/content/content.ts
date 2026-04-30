import { Readability } from '@mozilla/readability'
import { extractWithOverride } from './site-overrides'

type ExtractResponse =
  | { ok: true; title: string; text: string; wordCount: number; truncated: boolean }
  | { ok: false; reason: string }

const PRE_STRIP = [
  'figcaption',
  'figure',
  'picture',
  'aside',
  'time',
  '[role="complementary"]',
  '[role="note"]',
  '[role="figure"]',
  '[itemprop="caption"]',
  '[itemprop="copyrightHolder"]',
  '[itemprop="creditText"]',
  '[itemprop="datePublished"]',
  '[itemprop="dateModified"]',
  '[data-testid*="caption" i]',
  '[data-testid*="credit" i]',
  '[data-testid*="timestamp" i]',
  '[aria-label*="caption" i]',
  '[aria-label*="credit" i]',
  '.image-caption',
  '.wp-caption',
  '.wp-caption-text',
  '.thumbcaption',
  '.gallerytext',
  '.infobox',
  '.navbox',
  '.reference',
  '.references',
  '.reflist',
  '.footnote',
  '.footnotes',
  'sup.reference',
].join(', ')

const POST_STRIP = [
  PRE_STRIP,
  '[data-testid*="byline" i]',
  '[class*="caption" i]',
  '[class*="credit" i]',
  '[class*="byline" i]',
  '[class*="paywall" i]',
].join(', ')

const TEXT_BOILERPLATE: RegExp[] = [
  /^From Wikipedia, the free encyclopedia\.?\s*/i,
  /You have been granted access[^.]*\.\s*/gi,
  /Credit\.{2,3}[^.]*?(?:Times|Reuters|Associated Press|AP|Getty(?: Images)?|Bloomberg|AFP|EPA|Shutterstock|NYT)\.?\s*/g,
  /Published\s+[A-Z][a-z]+\s+\d{1,2},\s+\d{4}\s*/g,
  /Updated\s+[A-Z][a-z]+\s+\d{1,2},\s+\d{4}\s*/g,
]

function extract(): ExtractResponse {
  try {
    const override = extractWithOverride()
    if (override) {
      const wordCount = override.text.split(/\s+/).filter(Boolean).length
      return {
        ok: true,
        title: override.title,
        text: override.text,
        wordCount,
        truncated: override.truncated,
      }
    }

    const html = document.documentElement.outerHTML
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const base = doc.createElement('base')
    base.href = location.href
    doc.head.prepend(base)

    doc.querySelectorAll(PRE_STRIP).forEach((el) => el.remove())

    const article = new Readability(doc).parse()
    if (!article) return { ok: false, reason: 'Readability returned null' }
    if (!article.content) return { ok: false, reason: 'no content' }
    const title = (article.title || document.title || '').trim()
    const container = document.createElement('div')
    container.innerHTML = article.content

    container.querySelectorAll(POST_STRIP).forEach((el) => el.remove())

    const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()
    const titleNorm = norm(title)
    for (const heading of Array.from(container.querySelectorAll('h1, h2, h3, header'))) {
      if (titleNorm && norm(heading.textContent || '') === titleNorm) {
        heading.remove()
        break
      }
    }

    let text = (container.textContent || '').replace(/\s+/g, ' ').trim()
    for (const re of TEXT_BOILERPLATE) text = text.replace(re, ' ')
    text = text.replace(/\s+/g, ' ').trim()
    if (!text) return { ok: false, reason: 'empty text after trim' }
    const wordCount = text.split(/\s+/).filter(Boolean).length
    return { ok: true, title, text, wordCount, truncated: false }
  } catch (e) {
    return { ok: false, reason: `threw: ${(e as Error).message}` }
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'EXTRACT') return
  const result = extract()
  if (result.ok) {
    sendResponse({
      title: result.title,
      text: result.text,
      wordCount: result.wordCount,
      truncated: result.truncated,
    })
  } else {
    sendResponse({ error: result.reason })
  }
})
