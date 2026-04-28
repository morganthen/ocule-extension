# INTEGRATION.md (draft for the extension repo)

> Drop this file at the root of the Oculé Chrome Extension repo, alongside
> `CLAUDE.md`. It's the integration contract between this extension and the
> Oculé web app. The web-app side lives at
> `<ocule-webapp>/docs/extension-handoff.md` — read that for the full API.

## Decision: hand off via `localStorage`, not URL

V1 plan was to encode the article into `?text=...` and let Oculé read the
URL on mount. That works for short text, but breaks in production for most
articles:

- Chrome accepts very long URLs locally.
- Production hosts (Cloudflare / Netlify / Vercel / most CDNs) reject
  request lines beyond ~4–16 KB with `414 URI Too Long` or `431 Request
  Header Fields Too Large`.
- A 10 KB article — about 1,500 words — already lives near the cliff for
  the strictest hosts.

The Oculé web app accepts three handoff transports. The extension uses the
**`localStorage` inbox** transport. The URL param remains as a fallback for
share-link / bookmarklet contexts that aren't this extension's concern.

## Contract

The web app, on mount, reads:

```ts
const raw = localStorage.getItem('rsvp.inbox')
// expected payload:
//   { text: string, source?: string, ts?: number }
// Oculé deletes the key after reading it.
```

So the extension's job is:

1. Open `https://ocule.app/` (or your dev origin) in a new tab.
2. Before that tab's page-level JavaScript runs, set
   `localStorage['rsvp.inbox']` in **the new tab's origin**, with the
   article in the `text` field.
3. That's it. Oculé takes it from there.

Step 2 is the only non-obvious bit — see "Implementation" below.

## Manifest

Add to `manifest.json`:

```jsonc
{
  "manifest_version": 3,
  "permissions": [
    "activeTab",
    "scripting",     // needed for chrome.scripting.executeScript
    "tabs"           // needed to await tab creation
  ],
  "host_permissions": [
    "https://ocule.app/*"
    // "http://localhost:5173/*"  // add for local dev against the webapp
  ]
}
```

You should already have `activeTab` for Readability extraction in the popup.

## Implementation

Replace the existing "open URL" code path in your background service worker
with a write-then-open flow:

```ts
// background/background.ts
const OCULE_URL = 'https://ocule.app/'

async function openOculeWith(text: string, source?: string) {
  // 1. Create the tab pointed at Oculé.
  const tab = await chrome.tabs.create({ url: OCULE_URL, active: true })
  if (!tab.id) throw new Error('tab creation returned no id')

  // 2. Inject a function that writes to that tab's localStorage. Running
  //    with `injectImmediately: true` is the equivalent of document_start —
  //    it runs before Oculé's React tree mounts, so the synchronous read in
  //    App.tsx sees the inbox on first render.
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    injectImmediately: true,
    world: 'MAIN',          // run in page world so localStorage is shared
    func: (payload: { text: string; source?: string; ts: number }) => {
      try {
        localStorage.setItem('rsvp.inbox', JSON.stringify(payload))
      } catch {
        // localStorage can throw in private mode or when full; in that
        // case Oculé just won't pick anything up. The user lands on the
        // paste view and can paste manually.
      }
    },
    args: [{ text, source: source || 'ocule-extension', ts: Date.now() }],
  })
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'OPEN') return
  openOculeWith(msg.text, msg.source).catch((err) => {
    console.error('[ocule-ext] handoff failed:', err)
  })
  sendResponse({ ok: true })
  // returning true keeps the message channel open if you switch to async
  return true
})
```

Notes:

- `injectImmediately: true` is the API that replaces `run_at: document_start`
  for one-shot scripting injections in MV3.
- `world: 'MAIN'` puts the inject in the page's JavaScript world so the
  `localStorage` write hits the same storage Oculé reads. (`'ISOLATED'`
  has its own copy and would silently no-op for our purpose.)
- Don't await tab navigation events. `chrome.tabs.create` returns once the
  tab exists; `executeScript` with `injectImmediately` queues against the
  tab's earliest possible script execution, which beats Oculé's React
  hydration. No additional `chrome.tabs.onUpdated` listening is needed.

## Edge cases

- **User closes the new tab before the inject lands.** `executeScript`
  rejects with "No tab with id". Catch and log; nothing else to do.
- **`localStorage` write throws.** Private browsing or storage quota
  exceeded. The extension can't really recover. Oculé will boot to its
  paste view — fine fallback. Don't bother with retries.
- **Article exceeds `localStorage` quota.** Chrome's quota is ~5 MB
  origin-wide. A truly huge text (100k+ words) might bump near it if the
  user accumulates other Oculé state. Acceptable for V1; truncate to e.g.
  4 MB if you want a belt-and-braces guard.
- **Dev: testing against `localhost:5173`.** Add the dev origin to
  `host_permissions` in manifest. Use `OCULE_URL = 'http://localhost:5173/'`
  in dev builds.

## What you should *not* do

- **Don't** build the URL-encoded `?text=...` flow. Leave the URL param to
  bookmarklets / share buttons; this extension uses the inbox.
- **Don't** persist the inbox key on the extension side. The web app deletes
  it after reading. Re-creating it on each `OPEN` is correct.
- **Don't** also `postMessage` the same article. The web app's three
  transports are independent — sending more than one delivers the same
  article more than once and can momentarily flicker the paste view.

## Verifying the handoff

1. Build the extension and load `dist/` as unpacked.
2. Visit any article page.
3. Click the extension icon → "Read now."
4. New tab opens at Oculé. Within ~50 ms the reader should auto-start
   (no saved session) or land on the paste view with the article in the
   textarea (saved session present).
5. In the new tab's DevTools console:

   ```js
   localStorage.getItem('rsvp.inbox')   // should be null (Oculé consumed it)
   ```

If `rsvp.inbox` is still set when you check, the inject ran but Oculé
didn't read it — file a bug against the web app, not this extension. If
the new tab opens and the paste view is empty, the inject didn't run in
time — verify `injectImmediately: true` and `world: 'MAIN'`.

## When to revisit this contract

Bump the version of this file alongside any of:

- A change to the `rsvp.inbox` payload shape (adding `meta`, `chunks`, etc.)
- Switching transport (e.g. moving to `chrome.runtime` external messaging)
- Oculé adding its own URL hash recognition the extension should target

The web-app side will mirror those changes in
`<ocule-webapp>/docs/extension-handoff.md`. Keep the two files in sync.
