# Chrome Web Store Asset Brief — Oculé Extension

Handoff brief for producing the visual + written assets needed to publish the
Oculé Chrome Extension to the Chrome Web Store.

## Product context

- **Name:** Oculé
- **What it is:** Companion Chrome extension for the Oculé RSVP speed reader at
  https://ocule.app. Click the icon on any article page → popup shows the
  detected title and word count → click "Read now" → a new tab opens at ocule.app
  with the article pre-loaded for speed reading.
- **Tone:** Quiet, restrained, "dark library" aesthetic. No animation. No emoji
  anywhere in copy or visuals.

## Brand tokens (use these exactly)

| Token | Hex | Use |
|-------|-----|-----|
| Background | `#14110F` | Dominant surface |
| Foreground | `#E8E3DB` | Primary text |
| Muted | `#6B6358` | Secondary text |
| Accent | `#D4A574` | The amber — buttons, focal glyph |

- **Typography:** System monospace (SF Mono / Menlo / Monaco). No custom fonts
  in store assets either — keep it consistent.
- **Padding philosophy:** Generous negative space. The current popup is 320 px
  wide with 16 px padding and ~12 px between elements.

## Assets needed

### 1. Icons (required)

Three PNGs, transparent background, on-brand glyph (see "Icon design direction"
below).

| File | Size |
|------|------|
| `icons/16.png` | 16 × 16 |
| `icons/48.png` | 48 × 48 |
| `icons/128.png` | 128 × 128 |

Deliver as PNG with alpha. The 16 px version must read clearly in the Chrome
toolbar — avoid fine detail.

#### Icon design direction

Oculé = "ocular." The icon should evoke an eye / lens / focal point without
being literal or cute. Suggested directions, in order of preference:

1. **Single amber glyph on dark.** A stylized lowercase "o" with the inner
   counter (the hole) shifted off-center to suggest a pupil or aperture.
   Background `#14110F` rounded square, glyph `#D4A574`, no stroke.
2. **Aperture mark.** A minimal amber ring with a single dot inside, evoking
   a camera aperture or fixation point. Same dark background.
3. **Letter mark.** Just the letter "O" with the acute accent (Ó) in amber on
   the dark background, set in a geometric monospace.

Avoid: gradients, shadows, photographic eyes, any 3D effect. Flat and
restrained.

### 2. Store listing graphics (required)

| File | Size | Notes |
|------|------|-------|
| `store/promo-small.png` | 440 × 280 | "Small promo tile." Shown in store search results. |
| `store/screenshot-01.png` | 1280 × 800 | At least one screenshot is required; up to 5 allowed. |

#### Optional but nice

| File | Size | Notes |
|------|------|-------|
| `store/screenshot-02.png` | 1280 × 800 | Second angle of the flow |
| `store/screenshot-03.png` | 1280 × 800 | Third angle |
| `store/promo-marquee.png` | 1400 × 560 | Marquee tile, only used for featured placement |

#### Promo small tile (440 × 280)

Centered amber wordmark "Oculé" on the `#14110F` background. Below it, a single
muted line of monospace text: `read articles faster`. No screenshots, no UI
chrome — just typography. Generous margins.

#### Screenshots (1280 × 800 each)

Show the actual flow. Three suggested compositions:

1. **The popup in context.** Mock a browser window (toolbar visible) on a
   real-looking article page (use a Wikipedia or BBC article — anything with
   long-form prose). The Oculé popup is open in the top-right, showing:
   - A real article title (2 lines max, ellipsis if needed)
   - "{N} words" in muted text
   - The amber "Read now" button
   - The popup chrome should be the dark `#14110F` with the brand colors.
2. **The reader.** A clean shot of the Oculé reader at ocule.app mid-session,
   one word displayed large and centered. Caption-style text overlay (top-left,
   small monospace, muted): `one word at a time. up to 1000 wpm.`
3. **Before / after split.** Left half: cluttered article page (sidebars,
   ads, related links). Right half: the Oculé reader showing a single word.
   Caption overlay (bottom, small): `from cluttered to focused in one click.`

All screenshots: dark background outside the browser frame to match brand.
Avoid text that says "click here" or arrows pointing at things — let the
composition do the work.

### 3. Written copy

#### Short description (max 132 characters)

Use this verbatim or edit lightly:

```
Send any article to Oculé and start speed reading instantly. One click, one focused tab, no clutter.
```

(99 chars — leaves room.)

#### Long description (up to 16,000 characters)

Draft below. Edit for voice; do not add features that don't exist.

```
Oculé turns any article into a focused speed-reading session.

Click the Oculé icon on a Wikipedia entry, news story, blog post, or essay.
The extension detects the article body, shows you the title and word count,
and — when you click Read now — opens ocule.app in a new tab with the text
loaded and ready to read at your pace.

What it does
- Extracts the article body using the same engine as Firefox Reader View
- Strips captions, sidebars, footnotes, and other non-prose noise
- Hands the text off to ocule.app, where one word appears at a time
- Adjustable speed up to 1,000 words per minute

What it does not do
- No tracking. No analytics. No accounts.
- No data leaves your browser except the article text itself, sent to
  ocule.app over a local handoff to start your reading session.
- No backend. No storage beyond what the page you are reading already uses.

Permissions, plainly
- "Read your data on websites you visit" — required to extract the article
  text from the page you are currently viewing. Only runs when you click the
  icon.
- "Tabs" — required to open the new ocule.app tab.

Free. Open. Quiet.
```

#### Category

`Productivity`

#### Language

`English (United States)` — primary. Add others later if needed.

### 4. Privacy policy page

The store requires a public URL. Add a short page at
`https://ocule.app/privacy` (or similar) containing:

```
Oculé Privacy Policy

The Oculé Chrome Extension does not collect, transmit, or store any personal
data. When you click the extension icon, it reads the text content of the
page you are currently viewing and passes that text to https://ocule.app to
display in the speed reader. No article content, browsing history, or other
information is sent to any other server, retained, or shared with third
parties.

The Oculé web application stores your reading preferences (speed, theme) in
your browser's local storage. This data never leaves your browser.

Contact: [your email]
Last updated: [date]
```

### 5. Single-purpose justification

The store asks you to declare a single purpose and justify each permission.
Use these answers:

- **Single purpose:** "Extract the readable text from the current article page
  and open it in the Oculé speed reader."
- **`activeTab`:** "To read the article text from the page the user is
  currently viewing when they click the extension icon."
- **`scripting`:** "To inject the extracted article text into the new
  ocule.app tab via the documented localStorage handoff."
- **`tabs`:** "To open a new tab pointing at ocule.app and target it for the
  scripting injection."
- **Host permissions (`http://*/*`, `https://*/*`):** "Article extraction
  must work on any website the user visits. The extension only runs when
  the user explicitly clicks the toolbar icon."
- **Host permission (`https://ocule.app/*`):** "To inject the article text
  into the ocule.app tab the extension just opened."

## Deliverables checklist

- [ ] `icons/16.png`, `icons/48.png`, `icons/128.png`
- [ ] `store/promo-small.png` (440 × 280)
- [ ] `store/screenshot-01.png` (1280 × 800)
- [ ] `store/screenshot-02.png` (1280 × 800) — optional
- [ ] `store/screenshot-03.png` (1280 × 800) — optional
- [ ] `store/promo-marquee.png` (1400 × 560) — optional
- [ ] Short description (verbatim or edited)
- [ ] Long description (verbatim or edited)
- [ ] Privacy policy page live at a public URL

## File delivery

Drop all assets into `public/` in this repo (Vite copies `public/` into
`dist/` at build time):

```
public/
  icons/
    16.png
    48.png
    128.png
  store/
    promo-small.png
    screenshot-01.png
    ...
```

The icons get wired into `manifest.json` (the developer will handle that).
The `store/` files get uploaded directly to the Chrome Web Store dashboard
and do not need to ship inside the extension itself.
