# Working on Eewa

Read `README.md`, then `DESIGN.md` before touching a screen. The owner chose the look (their two reference images), the road map, the name and team scores. Do not change those without asking.

- Expo SDK 58, React Native 0.88, TypeScript strict, React Compiler on. Check the versioned Expo docs before using an API: https://docs.expo.dev/versions/v58.0.0/
- `npm run check` must pass. Rules of the game live in `src/game` and get a test first.
- Import with the file extension. The one exception is `@/lib/gravity`, which has a phone version and a browser version.
- Browser only: Expo Router reports no notch, so `_layout.tsx` measures it again. Reanimated `entering` animations pin the wrong size on the turned stage, so use CSS keyframes there.
- `useKeys` listens only on the screen that is on top. Keep it that way, or Escape in a round leaves the round.
- Adding a library can add phone permissions. Look with `npx expo config --type introspect`.
- The owner wants some motion on every screen. Give a new sticker its own line in `src/components/moves.ts` and use `alive`. Read `WORDS.md` before adding words.
- Text for people: plain words, no em dashes, no exclamation marks, no emoji. Local words get a one-line meaning.
- No accounts, tracking, adverts or network calls.
