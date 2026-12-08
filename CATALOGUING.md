# Screenshot cataloguing guide

When new screenshots are added, inspect each complete image and record all legible Chinese interface text in `src/data.json`, including common controls, app-specific wording, proper names, descriptions, counts, prices, dates, and clipped text. Include each distinct on-screen occurrence when its location matters. Search/zoom overlays, cards, review prose, image captions, and text partially hidden by a sheet are in scope. Mark text that cannot be read confidently as uncertain and retain a visible fragment as partial; do not silently complete it from context. The current expanded set includes examples of truncated restaurant recommendation counts and clipped route/filter text so the catalog shows how those cases should be handled.

Each region stores:

- `zh`: the text as it appears (retain punctuation and visible clipping where practical).
- `pinyin`: tone-marked pinyin for Chinese; leave Latin brand names in Latin characters.
- `en`: a contextual English translation. Preserve names, numbers, and units.
- `box`: `[left, top, width, height]`, as percentages of the full screenshot.
- `category`: `interface` for transferable navigation/actions, `app` for domain-specific labels or prose, and `detail` for names, changing values, dates, prices, and other one-off content.
- `confidence`: `clear`, `partial`, or `uncertain`.
- `note`: optional usage context, ambiguity, or reason a phrase is domain-specific.

Use the full phrase when that is what the interface displays, and add shorter chunks when they are useful on their own and can be highlighted cleanly. Repeated text in different places may share a learning key when the meaning is the same, but each image region needs its own ID and box. Assign unique IDs. Check every box against the screenshot at full size and confirm it stays within image bounds.

The Explore view defaults to transferable interface phrases; its category selector exposes app phrases, details, and all catalogued text. Practice defaults to interface and app phrases; learners can select details or all text. This keeps low-frequency material available without letting it dominate ordinary sessions.
