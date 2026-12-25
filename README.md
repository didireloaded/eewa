# Eewa

Forehead charades about Namibia, for phones. One Expo app for iPhone, Android and the browser. Seventeen decks (1,018 words) sit along the B1 from Oshikango to Noordoewer.

## Run it

```
npm install
npm start
```

- Browser: http://localhost:8085
- Phone: install Expo Go for SDK 58, join the same wifi, scan the code in the terminal
- Checks: `npm run check` (types, lint, tests)

## Where things are

| Folder | What |
| --- | --- |
| `src/data/decks` | The words. One line each: `Word` or `Word \| short meaning`. Change them here |
| `src/data/stops.ts` | The seventeen stops: town, title, picture, colour |
| `src/data/categories.ts` | Ten subjects that point at the cards in the decks, and the words held back until a speaker confirms them |
| `src/game` | The rules, without any screen: words, tilt, round, match. Tested in `tests/` |
| `src/state` | What is saved on the phone |
| `src/screens`, `src/components` | What people see |
| `src/theme` | Colours, sizes, pictures |
| `art` | Blender and Python files that make the stickers, sounds and icon |
| `WORDS.md` | Where the words come from and which ones a speaker should check |
| `DESIGN.md` | The look and the reasons for it. Read it before changing a screen |
| `CHECKS.md` | What was tested, how, and what was not |

## Not done yet

- On a real phone only the tilt has been tried (25 December 2026, it works). Sound, vibration and screen turning still need a look.
- The words need reading by people who speak the languages. Facts in Legends and Landmarks were looked up on 24 and 25 December 2026.
- No store listing, privacy page or app identifier.
