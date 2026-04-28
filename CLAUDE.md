# Oculé Chrome Extension — Project Context for Claude Code

Companion Chrome extension for https://ocule.app (the Oculé RSVP speed reader).
When a user clicks the extension icon on any webpage, it extracts the article text
using Mozilla Readability and opens Oculé in a new tab with the text pre-loaded.
No auth. No backend. No storage beyond what Chrome provides locally.

## What this does (nothing more)

1. User visits any article / blog post / news page
2. Clicks the Oculé extension icon
3. Popup appears — shows the detected article title + word count + a "Read now" button
4. Clicking "Read now" opens ocule.app in a new tab with the text URL-encoded as ?text=
5. Oculé auto-starts reading

That is the entire scope of v1. Do not add features beyond this.

## Stack (locked)

- Vite + React 18 + TypeScript
- @crxjs/vite-plugin — handles MV3 build complexity and hot reload
- @mozilla/readability — article extraction (same engine as Firefox Reader View)
- Tailwind CSS v3 — match Oculé's utility conventions
- Manifest V3

No backend. No auth. No chrome.storage beyond caching the last extracted title/word
count for the popup to display instantly before the content script re-runs.

## Architecture

### File structure

```
src/
  popup/
    Popup.tsx        # React UI — title, word count, "Read now" button
    popup.html       # entry point for the popup
    popup.tsx        # mounts Popup.tsx
  content/
    content.ts       # injected into active tab — runs Readability, sends result to popup
  background/
    background.ts    # service worker — handles opening the new tab
  styles/
    tokens.css       # copy Oculé's CSS vars for dark/light theming
manifest.json
vite.config.ts
```

### Message flow

1. Popup mounts — sends `{ type: 'EXTRACT' }` to the active tab via `chrome.tabs.sendMessage`
2. Content script receives it — runs Readability — replies with `{ title, text, wordCount }`
3. Popup displays title + word count
4. User clicks "Read now" — popup sends `{ type: 'OPEN', text }` to background service worker
5. Background opens `https://ocule.app/?text={encoded}` in a new tab

### URL encoding

Use `encodeURIComponent`. If text exceeds 400,000 characters (rare — most articles
are under 10,000 words), truncate to 400,000 chars and append a note to the text.
Chrome handles long URLs fine. This is a known v1 limitation, not a bug to solve now.

## Popup UI

Match Oculé's "dark library" aesthetic exactly.

- Dark background: #14110F, text: #E8E3DB, accent: #D4A574 (amber)
- Font: system monospace (Monaspace won't be available in the extension context)
- Popup width: 320px, height fits content — no fixed height
- States:
  - Loading: "extracting..." in muted text, no spinner
  - Success: article title (max 2 lines, ellipsis) + "{N} words" + amber "Read now" button
  - Error: "couldn't extract article text" in muted text + suggestion to paste manually at ocule.app
- No animation. No spinner. Static text transitions only. Keep it quiet.

## Readability failure cases to handle

- SPAs where content loads async: show error state, do not retry
- Paywalled pages: Readability extracts whatever is visible — that is fine
- PDF tabs: `chrome.tabs.sendMessage` will fail — catch it, show error state
- New tab / chrome:// pages: content script will not inject — catch it, show error state

## Known v1 limitations (do not fix these now)

- Readability occasionally misidentifies article body on non-standard layouts. Acceptable.
- Texts over 400k characters get truncated. Acceptable.
- No cross-device sync. Intentional.
- Extension only works on HTTP/HTTPS pages. Acceptable.

## Contract with the Oculé web app

Use the localStorage inbox transport. Authoritative API doc lives in the
Oculé webapp repo at docs/extension-handoff.md.

Background flow:

1. Receive {type:'OPEN', text} from the popup
2. chrome.tabs.create({ url: 'https://ocule.app' }) — capture the new tab id
3. chrome.scripting.executeScript({
   target: { tabId },
   func: (text) => localStorage.setItem('rsvp.inbox',
   JSON.stringify({ text, source: 'ocule-extension', ts: Date.now() })),
   args: [text],
   injectImmediately: true, // run at document_start
   })

Oculé reads rsvp.inbox synchronously on mount and clears it.

Required manifest permissions: "scripting", "tabs",
host_permissions: ["https://ocule.app/*"].

Do not pass the article via URL ?text= for production — it will exceed CDN
limits for most articles.

## Dev setup

```bash
npm install
npm run dev     # watch mode — load dist/ as unpacked extension in Chrome
npm run build   # production build
```

To load: Chrome - Extensions - Developer mode on - Load unpacked - select dist/

## Code style

- No emoji in code or UI copy
- No banner comments, no "Phase 1:" headers
- Terse, match the restraint of the main Oculé codebase
- TypeScript strict mode on
