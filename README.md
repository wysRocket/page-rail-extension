# Page Rail — a Manifest V3 Chrome extension sample

A small, honest example of a Chrome extension: it adds a fixed "reading rail" to any page, listing headings and long paragraphs so you can jump between them. Built as portfolio proof for Chrome-extension and MV3 work, with the limits stated up front.

## What it does

- Content script builds an outline of the page's headings and long paragraphs, assigning stable ids.
- A fixed panel on the right lists the outline; clicking an entry scrolls to it and briefly highlights the target.
- The toolbar button toggles the rail. Options page sets the minimum paragraph length and the maximum number of items.
- The page is nudged right by the rail's width while it is open, so text is not hidden underneath.

## Guardrails

- Hidden elements (`display:none`, `visibility:hidden`, `aria-hidden`, `script`/`style`/`svg`/`canvas`) are skipped.
- Paragraphs are listed only above a configurable length, so app UIs stay quiet.
- Ids are allocated with collision avoidance and reuse existing ids when present, so page anchors keep working.
- No network access, no remote code, no content sent anywhere.

## Verify it yourself

```bash
npm install
npm run build     # esbuild, three standalone IIFEs into dist/
npm run typecheck # tsc, strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes
npm test          # 10 vitest cases over jsdom
```

## Load it in Chrome

1. `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select this folder

## Verified behaviour (real Chrome, built artifact)

`dist/content.js` was injected into a fixture page in Chrome over CDP (Chrome refused `--load-extension` in the test profile, so the script was injected as Chrome would inject it). Observed:

- panel present and open; page body shifted
- 8 items: 5 headings (h1, h2, h2, h3, h2) and 3 paragraphs
- the `display:none` heading was excluded
- clicking "First section" scrolled the page from 0 to 967 and added the highlight class to `H2#first-section`
- the close button collapsed the panel and removed the body shift

## Limits, stated plainly

- The content script was verified by injection, not by loading the packaged extension: Chrome blocked `--load-extension` in the test profile. Packaging is standard MV3, but the store load path is untested.
- The popup and options pages are not covered by automated tests; they were typechecked and built only.
- `minimum_chrome_version` is set to 110; older Chromium builds are unsupported.
- No i18n, no sync of options across devices beyond `chrome.storage.sync`.
