# Screenwise — Chinese in context

Learn practical Chinese from screenshots of the apps you use. The collection contains 146 screens from Amap, Dianping, China Railway 12306, OPPO ColorOS settings, Contacts, Photos, Camera, Taobao, Meituan, Douyin, China Mobile, Ctrip, Didi, Doubao, Xiaoyuzhou, and Dingdong Grocery, with hand-curated Chinese text, pinyin, and contextual English translations.

## Run locally

Requires Node.js 22.18+ (or Node.js 24+) and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build:

```sh
npm test
npm run build
npm run preview
```

## Learning modes

- **Explore:** choose a screenshot, tap an outlined phrase, and read its pinyin, contextual meaning, and usage note. Search the phrase list, hide translations for recall practice, or zoom in.
- **Guess the meaning:** choose among four English translations for the highlighted phrase.
- **Find the button:** tap the Chinese phrase matching an English prompt. Outlined regions are the possible answers; scroll or zoom when necessary.
- **My progress:** see practiced phrases, accuracy, and phrases to revisit. A phrase becomes familiar after two consecutive correct answers. A later mistake returns it to the revisit pool.

Practice sessions support app/screenshot selection, phrase-category selection, 5/10/20 questions, pinyin hints, and filters for unseen phrases or previous mistakes. Everyday interface and app phrases are the default; names and changing details are available by choice. Sessions contain unique phrases and may be shorter than requested if the selected pool is small. Mistakes are weighted more heavily in future sessions. Session results offer immediate retries.

Progress is stored only in this browser under `screenwise-progress-v1`. It is not synced between devices. There are no accounts, API keys, or runtime external services. Clearing browser data removes progress. This is a curated starter collection; automatic screenshot import and OCR are not implemented.

## GitHub Pages

The GitHub Actions workflow in `.github/workflows/deploy.yml` tests and builds the app, then deploys `dist` to GitHub Pages on pushes to `main`. In **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. The intended project URL is:

https://srcole.github.io/screenshots_to_study_chinese/

Vite uses relative asset paths, so the app works under the repository subpath or a custom domain. No SPA rewrite rules are needed. Committed images in `public/screenshots/` are included in the published site; the original `input_screenshots/` folder remains ignored.

## Content and annotations

`src/data.json` contains each screenshot and its regions. Each region has Chinese text, tone-marked pinyin, contextual English, an optional note, a category, a confidence marker, and a bounding box `[left, top, width, height]` expressed as percentages of the full image. Phrase progress is shared by the combination of Chinese text and contextual translation, rather than the position of an occurrence.

The collection focuses on interface language rather than proper names, addresses, user posts, or every word visible in a screenshot. Translations describe the interface context; for example, 我的 means “My account” in a navigation bar. Content is manually curated and can be corrected directly in the JSON.

To add a screen, place a JPG in `public/screenshots/` and add its metadata and regions to `src/data.json` using the checklist in [CATALOGUING.md](CATALOGUING.md).

## Verification

`npm test` checks annotation bounds and image availability, unique session selection, progress recovery, cross-screen mistake handling, and multiple-choice validity. `npm run build` checks TypeScript and creates the production bundle.

Browser tests live in `tests/app.spec.ts`. With Playwright Chromium installed, run `npx playwright test`. To use an existing Chrome installation instead, set `PLAYWRIGHT_CHROME_PATH` to its executable path.

To run browser checks against the deployed project path instead of starting a local server, set `SCREENWISE_URL=https://srcole.github.io/screenshots_to_study_chinese/` when running `npx playwright test`.
