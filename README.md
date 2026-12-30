# Eewa

<img src="assets/logo/eewa-logo-yellow.png" alt="The word EEWA with Tok, a cheerful beetle, standing in front of it" width="320">

Forehead charades about Namibia, for phones. One Expo app for iPhone, Android and the browser. 22 decks (1,877 cards) sit along the B1 from Oshikango to Noordoewer, with turn-offs to Rundu and Katima, Swakop and Walvis, and Lüderitz. The app asks how old you are and who is playing. **Adults** get everything. **Family** gets the 1,574 cards without a grown-up mark. **Kids** get 325 easy ones. **After dark** has only the 266 raw ones, in six decks of its own, with the whole app dark and a "sip or dare" after every round. Under 18, only Family and Kids are there.

**Two combis** is a second game in the same app, behind a card on the Teams page. Two teams race down the B1 on one phone that is passed around: one player describes six words in 45 seconds, and the combi drives one stop for each word the team gets. The first in Noordoewer wins.

## Run it

```
npm install
npm start
```

- Browser: http://localhost:8085
- Phone: install Expo Go for SDK 58, join the same wifi, scan the code in the terminal
- Checks: `npm run check` (types, lint, tests)
- Everything at once: `npm run verify`. It makes a new browser version, then goes through every screen and button and plays every card at two phone sizes. GitHub does the same after every push (`.github/workflows/checks.yml`)
- One part of it, on the browser version you made last with `npm run build:web`: `npm run test:screens` or `npm run test:cards`. They need Google Chrome. Set `CHROME` if it is not in the usual place on a Mac

## Where things are

| Folder | What |
| --- | --- |
| `src/data/decks` | The words. One line each: `Word` or `Word \| short meaning`, with `\| 18+` at the end for adults only. Change them here |
| `src/data/stops.ts` | The 22 stops: town, title, picture, colour, and the road to take if it is not on the B1 |
| `src/data/night-stops.ts` | The six stops of After dark |
| `src/data/kids.ts` | Which cards are easy enough for Kids |
| `src/data/sips.ts` | Sip or dare: `Who \| dare` |
| `src/data/team-dares.ts` | The dares for the team that is behind in Two combis, After dark only |
| `src/data/race-cards.ts` | The cards of Two combis: names, places, songs, food, slang and headlines, four words at most |
| `src/data/towns.ts` | The towns the two combis pass |
| `src/data/categories.ts` | Ten subjects that point at the cards in the decks |
| `src/game` | The rules, without any screen: words, tilt, round, match. Tested in `tests/` |
| `src/state` | What is saved on the phone |
| `src/screens`, `src/components` | What people see |
| `src/theme` | Colours, sizes, pictures |
| `assets/logo` | The logo, on nothing and on yellow. Made by `art/logo.py` |
| `plugins` | One setting for Android that Expo has no name for, and the step that makes the security rule of the finished browser version stricter |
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
- Answer the age rating questions with the adults' decks and sip or dare in mind (drinking, sex, coarse humour). It will probably raise the rating.
- Signing and build numbers (`eas.json`). The Android project that Expo makes signs with a test key, which a store refuses.
- The store pages, with an address for support and a privacy page. Apple wants that privacy page to be reachable from inside the app too.
- Some cards name real people. Have a reason ready in case a reviewer asks, and read those cards again shortly before.
- Decide about `requireFullScreen` in `app.json`. It keeps a round sideways, but on an iPad with several windows or a folding iPhone the app can get black edges.
- Try it on a real iPhone, iPad and Android phone, with VoiceOver and TalkBack too.
- Android asks for INTERNET and ACCESS_NETWORK_STATE because the libraries do. The app uses neither. Block both for the store build only: a development build needs them to reach this computer.
- Put the notices from `THIRD-PARTY.md` inside the app.
- For a public website, let the host send the security rule from `dist/index.html` as a header too, with `frame-ancestors 'none'` added. A page cannot set that part for itself.
