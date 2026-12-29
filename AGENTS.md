# Working on Eewa

Read `README.md`, then `DESIGN.md` before touching a screen. The owner chose the look (their two reference images), the road map, the name and team scores. Do not change those without asking.

- Expo SDK 58, React Native 0.88, TypeScript strict, React Compiler on. Check the versioned Expo docs before using an API: https://docs.expo.dev/versions/v58.0.0/
- `npm run check` must pass. Rules of the game live in `src/game` and get a test first. After a change to a screen or a word run `npm run verify`, which does everything. GitHub runs the same on every push.
- Import with the file extension. The exceptions are `@/lib/gravity` and `@/lib/share-picture`, which have a phone version and a browser version.
- Browser only: Expo Router reports no notch, so `_layout.tsx` measures it again. Reanimated `entering` animations pin the wrong size on the turned stage, so use CSS keyframes there.
- The road: `geometry.ts` lays it, `drive.ts` drives the combi with plain sums that have tests, `use-ride.ts` runs them on the thread that draws. The combi is one picture with sixty views, made by `art/spin.py` and `art/spin_sheet.py`. After a change to the van run both again.
- The React Compiler remembers the answer of a function by what is passed in. A function that reads a store by itself goes stale on screen. Pass the value in, or use a hook such as `usePicked`.
- Never read `STOPS` or `CATEGORIES` on a screen. Use `useShelf()` from `src/state/crowd.ts`, or a family sees cards for adults.
- Colours come from `useColor()` or `themed()` in `src/theme/look.ts`, never straight from the tokens, or the screen stays bright in After dark. The speed sign is the exception.
- Two combis (`src/screens/race`, `src/game/race.ts`, `src/game/seats.ts`) is a second game in the same app. The owner wants the first one left as it is: the race never touches `match` or `lineup`, and its one door is the card on Teams.
- A score does not change after a round. The owner asked for that.
- Do not say on a screen what an age unlocks, and do not save the age itself.
- Whose turn it is, the turn's name and the winner come from `src/game/match.ts`, the tie-breaker included.
- `src/lib/share-picture` has a phone and a browser version. `react-native-view-shot` must not reach the browser version.
- A page behind a round must stand still. `Page`, the road and the stops wrap their contents in `InFront` (`src/components/front.tsx`), and stickers and rings listen to it.
- Something new saved on the phone has to be registered before `loadSaved` runs. If only one page uses it, import its file in `_layout.tsx`, as `opened.ts` is.
- The browser version may not load anything from another address or run a script inside the page. The rule is in `public/index.html`, and `plugins/tighten.mjs` makes it stricter at the end of `npm run build:web`.
- `useKeys` listens only on the screen that is on top. Keep it that way, or Escape in a round leaves the round.
- Adding a library can add phone permissions. Look with `npx expo config --type introspect`.
- A message that appears by itself goes through `Status` or `useSpoken` (`src/components/status.tsx`). Without it VoiceOver and TalkBack say nothing.
- Text grows up to `TEXT_LIMIT`. A layout that counts on the height of text uses `useTextScale()` from `src/lib/room.ts`. A browser always reports 1, so there the effect cannot be seen.
- The owner wants some motion on every screen. Give a new sticker its own line in `src/components/moves.ts` and use `alive`. Read `WORDS.md` before adding words.
- Text for people: plain words, no em dashes, no exclamation marks, no emoji. Local words get a one-line meaning.
- Added or removed cards? The counts in `README.md` have to follow, and a test says so.
- Shown cards are saved as one list of card ids (`src/state/progress.ts`), not per deck.
- Renaming a card? `src/data/categories.ts` points at cards by their text, and the tests will say so.
- No accounts, tracking, adverts or network calls.
