# Eewa

<img src="assets/logo/eewa-logo-yellow.png" alt="The word EEWA with Tok, a cheerful beetle, standing in front of it" width="320">

Forehead charades about Namibia, for phones. One Expo app for iPhone, Android and the browser. Twenty-two decks (1,597 cards) sit along the B1 from Oshikango to Noordoewer, with turn-offs to Rundu and Katima, Swakop and Walvis, and Lüderitz. The app asks who is playing: adults get everything, families get the 1,473 cards without a grown-up mark.

## Run it

```
npm install
npm start
```

- Browser: http://localhost:8085
- Phone: install Expo Go for SDK 58, join the same wifi, scan the code in the terminal
- Checks: `npm run check` (types, lint, tests)
- Checks in a real browser: `npm run build:web`, then `npm run test:screens` (every screen and button) and `npm run test:cards` (every card at two phone sizes). They need Google Chrome. Set `CHROME` if it is not in the usual place on a Mac

## Where things are

| Folder | What |
| --- | --- |
| `src/data/decks` | The words. One line each: `Word` or `Word \| short meaning`, with `\| 18+` at the end for adults only. Change them here |
| `src/data/stops.ts` | The twenty-two stops: town, title, picture, colour, and the road to take if it is not on the B1 |
| `src/data/categories.ts` | Ten subjects that point at the cards in the decks |
| `src/game` | The rules, without any screen: words, tilt, round, match. Tested in `tests/` |
| `src/state` | What is saved on the phone |
| `src/screens`, `src/components` | What people see |
| `src/theme` | Colours, sizes, pictures |
| `assets/logo` | The logo, on nothing and on yellow. Made by `art/logo.py` |
| `plugins` | One setting for Android that Expo has no name for |
| `tests/browser` | The browser checks and the small driver behind them |
| `art` | Blender and Python files that make the stickers, sounds and icon |
| `WORDS.md` | Where the words come from and which ones a speaker should check |
| `DESIGN.md` | The look and the reasons for it. Read it before changing a screen |
| `CHECKS.md` | What was tested, how, and what was not |
| `THIRD-PARTY.md` | Typefaces and libraries by others, with their licences |

## Not done yet

- On a real phone only the tilt has been tried (25 December 2026, it works). Sound, vibration, screen turning and the new driving still need a look. On an iPhone, also turn it the other way round between two rounds: the words should stay upright.
- The words need reading by people who speak the languages. `WORDS.md` lists the ones to ask about.

## Before a store release

- Choose the app identifiers. They cannot be changed after the first upload.
- Answer the age rating questions with the adults' deck in mind (drinking, sex, coarse humour). It will probably raise the rating.
- Signing and build numbers (`eas.json`), a privacy page and the store pages.
- Android asks for INTERNET and ACCESS_NETWORK_STATE because the libraries do. The app uses neither. Block both for the store build only: a development build needs them to reach this computer.
- Put the notices from `THIRD-PARTY.md` inside the app.
- For a public website, let the host send the security rule from `public/index.html` as a header, without `'unsafe-eval'` and with `frame-ancestors 'none'`.
