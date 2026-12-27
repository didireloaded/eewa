# Checks

Last full run: 27 December 2026, in Google Chrome on a Mac, on the finished browser version, with phone sizes, touch, keys and a pretend tilt sensor. On a real phone only the tilt has been tried: the owner played with it on 25 December 2026 and said it works. **Nothing else has been checked on a phone, iOS Simulator or Android emulator.**

| Check | Result |
| --- | --- |
| Types, lint, 99 tests (`npm run check`) | PASS |
| iPhone, Android and browser versions build | PASS |
| Every screen and every kind of control, 176 steps (`npm run test:screens`) | PASS |
| "Skip to the road" from Rules 48 times and "See who won" 44 times, on a slowed computer too: always the right page | PASS in the browser |
| Checks on GitHub (`.github/workflows/checks.yml`) | NOT RUN. The first push on 27 December did not start them: GitHub reports a billing lock on the account |
| Every card, played to the end in all 22 decks and 10 categories, as adults, 3,053 showings at 844x390 and again at 568x320 (`npm run test:cards`): whole, inside the screen, at least 51 px high at the small size, no word twice, the right meaning under the word (20 px or more, clear of the clock and buttons) and again on the results | PASS |
| A round by nodding, with a pretend sensor that reports like Android and like an iPhone, four times over | PASS |
| The opening: photographed at thirteen moments at 390x844, and its last picture at 320x568, 844x390 and 1280x800. Shown once, skipped, and shown again from Rules | PASS in the browser. Sound and vibration in it: NOT RUN |
| Family: no After dark on the road or by its address, and a picked adult deck does not play. The marks themselves are tested in `tests/decks.test.ts` | PASS |
| The nodding game with a pretend sensor (Android only) and by button | PASS in the browser. On a phone: NOT RUN |
| The result as a picture: drawn and handed to the browser's share sheet | PASS in the browser. The phone version uses other code and is NOT RUN |
| The new pages photographed at 390x844, 320x568 and 844x390 | PASS |
| The combi driving at five window sizes: 60 frames a second, 95 of 100 frames within 16.8 ms, never off screen | PASS, measured before the evening of 26 December and not again since. On its side (844x390) it leaves the screen for 12 frames in one hard fling, accepted |
| Reduced motion: no loop runs, the combi still follows the page | PASS |
| Pages behind a round stand still | PASS in the browser, where they are not drawn at all. NOT RUN on a phone |
| Typing in a deck of 200 words on a computer slowed down six times: 44 ms a letter | PASS |
| Works with the security rule on: sound, own decks, results, live reload | PASS |
| Nothing is asked from another address | PASS |
| Phone build: no microphone, storage, activity or background sound, marked as a game for Android | PASS (read from the generated settings) |
| Contrast: lowest text is 5.7 to 1 | PASS on 25 December, colours unchanged |
| Real phone, tilt (the owner's own, model not noted) | PASS, reported by the owner on 25 December |
| Real phone: sound, vibration, turning the screen, the new driving, speed | NOT RUN |
| iPhone turned the other way round between two rounds | NOT RUN, needs a phone |
| iOS Simulator (none installed), Android emulator (none installed) | NOT RUN |
| VoiceOver and TalkBack | NOT RUN |
| Text larger than 150% | NOT RUN |
| Local words read by people who speak the languages | NOT RUN |

## Found and fixed on 27 December 2026

- Saved decks and scores that the phone failed to read at the start were written over by the next change. Nothing is written over them now until they were read or set aside.
- A word could still be dealt, and used up, in the moment after the time ran out, or after a pause at the very end.
- Words typed but not added did not count towards the five a deck needs, so Play stayed away.
- A stop could stay behind the bottom bar on a phone with a line at the bottom edge. Worked out from the sizes, NOT RUN on such a phone.
- The server for the browser checks stopped on an address it could not read.

## Found and fixed on 26 December 2026

- The opening came back on every visit, because the note that it was seen was registered too late to be read.
- A team's points were lost when the app was closed on the results page. They are kept the moment the round ends.
- The warning that the phone is not saving went away too early when something else could still be saved.
- Words with Khoekhoe click letters counted as the same word in a deck of your own.
- Damaged saved data was written over. A copy is kept now.
- Words typed but not added were left out when Play was pressed, and lost when the phone closed the app.
- A deck cut below five words stayed on the trip.
- Two quick taps on Play opened two rounds.
- Lights that somebody put out started again by themselves while the phone was still on a forehead.
- Tilt practice went on listening, and buzzing, behind a round.
- Names on the road ran under the plus on small phones and were cut short at 360 and 375 wide.
- VoiceOver on an iPhone had no name for the two fields of a deck.
- "1 words left".
- In a slow browser, "Skip to the road" could end on Rules (10 of 48 tries) and "See who won" on the road (1 of 14). Phones have no such history and were not affected.
- A card shown at a stop came back through a category.
- A mistyped 18+ mark would have let a card through to a family.
- The browser checks could wait for hours after they had finished, for a helper program of Chrome.

## Security (26 December 2026)

No secret, personal detail or network call was found in the app or in the history of this repository. Nothing leaves the phone. `npm audit` names two high and five moderate problems in building tools. None of that code is in the finished app, and the offered repair would put the app back to an old version of Expo, so do not run `npm audit fix --force`.

## Delivery gate (antislop)

**Hard gate**

- R-02 PASS: no em dash in the app, its settings or its notes.
- R-03 PASS: nothing overflows and no control is under 44 px on eleven pages at eight sizes. Names on the road are whole and clear of their button at nine widths, from 320 to 768.
- R-17, R-18, R-36 PASS: the only numbers are word counts from the decks. No reviews, users or claims.
- R-23 PASS: the look follows the owner's two references. The owner chose the app icon, Tok winking, from three drawings on 25 December 2026. Looked at in iPhone, round, square and one-colour shapes; not yet on a real home screen.
- R-24 PASS: all five dock items open a page.
- R-25 PASS: ink on the five colours 6.3 to 12.0, white on ink 18.3, ink on the red screen 5.7.
- R-26, R-35 PASS in Chrome: 176 steps, listed below. On a phone only the tilt has been tried.
- R-27 PASS: first use, no decks yet, too few words, asking for motion, motion refused, paused, no words left, time up, wrong address, broken screen, phone not saving.
- R-28 PASS: there is no FAQ.
- R-32 PASS: see "Keyboard".
- R-33 PASS: no script rewrites the app.
- R-34 PASS: one theme, no switch.
- R-37 PASS: direction in `DESIGN.md`, chosen by the owner.
- R-38 PASS: names and facts were looked up, and the slang was read against sources again on 26 December 2026. A few words still need speakers, see `WORDS.md`.

**Technique with a reason**

- R-01 PASS: one colour per screen, fading to white so the dock and lists stand clear. From the owner's references.
- R-04 PASS: each icon names the page or action it belongs to.
- R-06 PASS: Anton, because a word has to be read from four metres.
- R-07, R-09, R-10, R-13 PASS: no background pattern, badge, glass or glow. The rings are flat circles behind one object.
- R-08 PASS: arrows only where they move to the next or previous stop.
- R-12 PASS: one shadow, on the trip tray and dialogs, which sit above the page.
- R-14 PASS: cards are used for lists of one kind of thing.
- R-19 PASS: movement shows where you are, the start lights, the answer and the last ten seconds. The small loops on stickers and circles are the owner's explicit wish, noted in `DESIGN.md`.
- R-22 PASS: every sticker shows the subject of its deck and was modelled for this app.

**Alive, not only clean**

- PASS: dials are ENERGY 3, RHYTHM 3, MOTION 2. One object leads each screen. The accent is the ink button. The motif is the B1 and Tok, who taps the last ten seconds.

**Craft**

- C-1, R-31 PASS: reasons in `DESIGN.md`.
- C-2, C-3, C-4, C-5 PASS: no dead control, no filler section, all states covered, no invented fact.
- R-05, R-20, R-30 PASS: home is a road through Namibia, which would make no sense in another app. The references gave the finish, none of their characters or layouts.
- R-11 PASS: pills are only for actions, 28 for cards, 16 for fields.
- R-15, R-16 PASS: buttons say what they do ("Back to the road", "See who won"). No buzzwords.
- R-21 PASS: bright only, with the reason in `DESIGN.md`.
- R-29 PASS: five colours, one per stretch of road, one at a time on screen.

## Every step

### Own decks

- PASS first deck, from the empty page: /deck/new
- PASS the name is saved while typing: Office jokes
- PASS Green: leaf
- PASS Blue: sky
- PASS Coral: coral
- PASS Purple: iris
- PASS Yellow: sun
- PASS Add with nothing typed says so: Type a word first
- PASS words still in the box count towards playing: Play this deck
- PASS five words, one per line and with commas: 5
- PASS a word twice is refused: 1 already in the deck
- PASS take a word out and put it back: 5
- PASS words still in the box are kept when the page is hidden, and can still be changed: box still says Payslip
- PASS Play takes the words in the box along: /deck/new
- PASS back to the list: /decks
- PASS the card and its pencil open the deck: both
- PASS a deck cut below five words leaves the trip: Surprise
- PASS Delete, Keep it: 4
- PASS Delete, Delete deck: A deck only your people get
- PASS a deck that does not exist opens an empty one: Nothing here yet
- PASS no errors, and nothing asked from anywhere else: 49 requests

### Wrong addresses

- PASS unknown page: /
- PASS /play with nothing to show: /
- PASS /results with nothing to show: /
- PASS no errors, and nothing asked from anywhere else: 80 requests

### The nodding game

- PASS with the phone: nod, look up, nod is a local: You nod like a local
- PASS by button, one wrong, is a tourist: 2 out of 3
- PASS Next goes on: Pick your animal
- PASS no errors, and nothing asked from anywhere else: 57 requests

### Movement

- PASS something moves on /: 5 loops
- PASS something moves on /stop/december: 8 loops
- PASS something moves on /categories: 10 loops
- PASS something moves on /decks: 4 loops
- PASS something moves on /teams: 2 loops
- PASS something moves on /rules: 4 loops
- PASS pages behind a round stand still: 4 on the round, 0 held behind it
- PASS no errors, and nothing asked from anywhere else: 148 requests

### Road and dock

- PASS Settings and back: /
- PASS all 22 stops open, and back returns: 22 opened
- PASS every plus adds its deck: 22 decks on this trip
- PASS a check takes it off again: 21 decks on this trip
- PASS the middle button plays the mix: /
- PASS Clear empties the trip: Surprise
- PASS Surprise picks a stop: /
- PASS dock: My decks, Teams, Rules, Road: all four
- PASS Browse by category: /
- PASS Find a town drives there: Keetmanshoop on screen
- PASS Back up to the start: at the top
- PASS no errors, and nothing asked from anywhere else: 120 requests

### A round by tapping

- PASS two quick taps on Play open one round: 1 opened
- PASS the lights, then a word: Oshakati Mambo
- PASS right and pass: Grootman giving advice
- PASS stop, and drive on to the same word: Grootman giving advice
- PASS the speed sign stops the clock too: 58 seconds, standing still
- PASS another app in front keeps it stopped: Roadblock
- PASS End and score: 1 passed
- PASS tapping a word switches it: Oshakati Mambo. The handshake in three parts. Right
- PASS a word put away does not come back until it is let back: Grootman giving advice
- PASS Play again: /play
- PASS Leave, no score: /stop/kasi
- PASS stopping the lights goes back to the start page: /stop/kasi
- PASS the clock runs out and shows the results: /results
- PASS no errors, and nothing asked from anywhere else: 46 requests

### Names on the road

- PASS 320 wide: all names whole and clear of the button
- PASS 344 wide: all names whole and clear of the button
- PASS 360 wide: all names whole and clear of the button
- PASS 375 wide: all names whole and clear of the button
- PASS 390 wide: all names whole and clear of the button
- PASS 402 wide: all names whole and clear of the button
- PASS 412 wide: all names whole and clear of the button
- PASS 430 wide: all names whole and clear of the button
- PASS 768 wide: all names whole and clear of the button
- PASS no errors, and nothing asked from anywhere else: 814 requests

### Stop pages

- PASS 30 seconds: 30
- PASS 100 seconds: 100
- PASS 120 seconds: 120
- PASS 60 seconds: 60
- PASS plus on and off: 0
- PASS swiping goes one stop on: /stop/up-north
- PASS Play opens that stop: /stop/up-north
- PASS a stop that does not exist goes to the road: /
- PASS no errors, and nothing asked from anywhere else: 52 requests

### One card, two ways in

- PASS a category leaves out what its stops have shown: Sho da
- PASS and the stop knows it has been shown: All words seen
- PASS no errors, and nothing asked from anywhere else: 48 requests

### The first time

- PASS the opening comes first: EEWA
- PASS the steps lead to the road: /
- PASS it does not come back: /
- PASS Rules shows it again, and Skip leaves: /
- PASS Skip still asks who is playing: family
- PASS no errors, and nothing asked from anywhere else: 112 requests

### A full phone

- PASS silent while saving works: false
- PASS says so, and the switch still works: false to true
- PASS gone after the next save that works: gone
- PASS no errors, and nothing asked from anywhere else: 24 requests

### Movement switched off

- PASS nothing loops on /: 0 loops
- PASS nothing loops on /stop/december: 0 loops
- PASS nothing loops on /categories: 0 loops
- PASS nothing loops on /teams: 0 loops
- PASS nothing loops on /rules: 0 loops
- PASS the combi still follows the road: /stop/coast
- PASS no errors, and nothing asked from anywhere else: 130 requests

### A round by nodding

- PASS starts by itself on the forehead: The plug
- PASS nod is right: 1 right
- PASS look up passes: 1 right
- PASS staying down counts once: 2 right
- PASS leaving: /stop/kasi
- PASS lights put out by hand stay out until the phone was lowered: Atata, is that true
- PASS practice on the rules page is silent during a round: no answer heard
- PASS no errors, and nothing asked from anywhere else: 61 requests

### Every page at every size

- PASS 320x568: 11 pages
- PASS 360x640: 11 pages
- PASS 390x844: 11 pages
- PASS 430x932: 11 pages
- PASS 568x320: 11 pages
- PASS 844x390: 11 pages
- PASS 768x1024: 11 pages
- PASS 1280x800: 11 pages
- PASS no errors, and nothing asked from anywhere else: 1497 requests

### Family or adults

- PASS somebody who had the app before is asked once: /
- PASS a family has no After dark: /
- PASS a picked deck for adults waits until adults play again: 21 decks
- PASS it is remembered: family
- PASS no errors, and nothing asked from anywhere else: 83 requests

### Rules and settings

- PASS Nod: Eewa
- PASS Look up: Aaye
- PASS Set up teams: /rules
- PASS Change how far to tilt: /settings
- PASS Sounds: false
- PASS Vibration: false
- PASS Play by tapping: true
- PASS Swap the tilt: false
- PASS Light: light
- PASS Firm: firm
- PASS Normal: normal
- PASS Start all words over: Leave them, then yes: 0
- PASS Bring them all back: 0
- PASS Back: /rules
- PASS no errors, and nothing asked from anywhere else: 40 requests

### Categories

- PASS all 10 open a round, and leaving returns: 10 opened
- PASS every plus works, and Clear: 0
- PASS back, opened from a link: /
- PASS no errors, and nothing asked from anywhere else: 53 requests

### Sound

- PASS lights and answers are heard: 4 played
- PASS no errors, and nothing asked from anywhere else: 31 requests

### Keyboard

- PASS arrows walk between stops: /stop/wild
- PASS Tab reaches everything, each with a ring: 6: Back to the road, Add Wild animals to the trip, Previous stop, Omuthiya, Next stop, Tsumeb, 60 seconds, Play Wild animals
- PASS Enter on Play, Enter on Start, arrows answer: 1 passed
- PASS Escape closes a question: opens on the safe button, closes
- PASS no errors, and nothing asked from anywhere else: 50 requests

### A round by nodding, iPhone

- PASS starts by itself on the forehead: Chommie who only calls for money
- PASS nod is right: 1 right
- PASS look up passes: 1 right
- PASS staying down counts once: 2 right
- PASS leaving: /stop/kasi
- PASS lights put out by hand stay out until the phone was lowered: Voetsek, dog
- PASS practice on the rules page is silent during a round: no answer heard
- PASS no errors, and nothing asked from anywhere else: 61 requests

### Teams, a whole match

- PASS six teams at most, then two again: 2
- PASS it takes two: It takes two teams
- PASS a name of your own: Start with Ouma and co
- PASS 3 turns each: 3
- PASS 5 turns each: 5
- PASS 2 turns each: 2
- PASS 1 turn each: 1
- PASS start: the road says who is up: Ouma and co is up
- PASS End this match, Play on: Ouma and co is up
- PASS first turn scores two: 1 passed
- PASS the points survive closing the app on the results page: scores 2 points, turns 2,0 points
- PASS second turn, one word switched afterwards: See who won
- PASS a draw: draw
- PASS the result can be shared as a picture: 239 kB
- PASS tie-breaker: 30 seconds each, then a winner: Ouma and co wins
- PASS Rematch starts at nothing: 0,0
- PASS End the match goes back to choosing teams: Who plays
- PASS no errors, and nothing asked from anywhere else: 251 requests

## From 25 December 2026, not repeated

Also checked then: a notch at 393x852 and 844x390.

### Production build, a screen that breaks

- PASS A screen that breaks shows Flat tyre: Flat tyre, decks and scores are safe
- PASS Back to the road, even while that screen is still broken: the road, with all 17 stops
- PASS A broken round also ends on the road: back on the road
- PASS Afterwards everything works again: /stop/padkos
- PASS console: no errors or warnings

### Production build, storage switched off in the browser

- PASS Storage switched off in the browser: the road still opens and says it cannot save: This phone is not saving
- PASS and a round can still be played: /results, 2 right
- PASS console: no errors or warnings
