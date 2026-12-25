# Checks

Last full run: 25 December 2026, in Google Chrome on a Mac, with phone sizes, touch, keys and notch emulated. On a real phone only the tilt has been tried: the owner played with it on 25 December 2026 and said it works. **Nothing else has been checked on a phone, iOS Simulator or Android emulator.**

| Check | Result |
| --- | --- |
| Types, lint, 59 tests (`npm run check`) | PASS |
| iPhone, Android and browser bundles build | PASS |
| Every control pressed, one at a time, and motion (165 steps, listed below), and 34 more for Browse by category | PASS |
| Keyboard only: reach, focus ring, Enter, Space, Escape, arrows | PASS |
| Reduced motion: no loop runs, the combi still follows the page | PASS |
| Frames per second against the version before the motion | PASS, no difference (30 for both, the limit of the test browser). Not measured on a phone |
| The new motion on a real phone | NOT RUN |
| Contrast: lowest text is 5.7 to 1 | PASS |
| Works without internet: nothing is asked from another address | PASS |
| Phone build asks for no microphone, storage, activity or background sound | PASS (read from the generated settings) |
| Real phone, tilt (the owner's own, model not noted) | PASS, reported by the owner |
| Real phone: sound, vibration, turning the screen, speed | NOT RUN |
| iOS Simulator, Android emulator | NOT RUN |
| VoiceOver and TalkBack | NOT RUN |
| Local words read by people who speak the languages | NOT RUN |

## Delivery gate (antislop)

**Hard gate**

- R-02 PASS: no em dash in the app, its settings or its notes.
- R-03 PASS: nothing overflows at the sizes in `DESIGN.md`. No pressed control is under 44 px.
- R-17, R-18, R-36 PASS: the only numbers are word counts from the decks. No reviews, users or claims.
- R-23 PASS: the look follows the owner's two references. The owner chose the app icon, Tok winking, from three drawings on 25 December 2026. Looked at in iPhone, round, square and one-colour shapes; not yet on a real home screen.
- R-24 PASS: all five dock items open a page.
- R-25 PASS: ink on the five colours 6.3 to 12.0, white on ink 18.3, ink on the red screen 5.7.
- R-26, R-35 PASS in Chrome: see the list below. On a phone only the tilt has been tried.
- R-27 PASS: first use, no decks yet, too few words, asking for motion, motion refused, paused, no words left, time up, wrong address, broken screen, phone not saving.
- R-28 PASS: there is no FAQ.
- R-32 PASS: see "Keyboard only".
- R-33 PASS: no script rewrites the app.
- R-34 PASS: one theme, no switch.
- R-37 PASS: direction in `DESIGN.md`, chosen by the owner.
- R-38 PASS: names and facts were looked up. The meanings of local words still need speakers.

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

### Road, stops, dock, rules and settings (390x844, touch)

- PASS Settings button on the road: /settings
- PASS Settings, Sounds: true to false and back, saved
- PASS Settings, Vibration: true to false and back, saved
- PASS Settings, Play by tapping: false to true and back, saved
- PASS Settings, Swap the tilt: false to true and back, saved
- PASS Settings, How far to tilt, Light: light
- PASS Settings, How far to tilt, Firm: firm
- PASS Settings, How far to tilt, Normal: normal
- PASS Settings, Start all words over is off while nothing has been shown
- PASS Settings, Back: /
- PASS Seventeen stops on the road: 17
- PASS Road, December: opens /stop/december, back returns
- PASS Road, Up north: opens /stop/up-north, back returns
- PASS Road, Wild animals: opens /stop/wild, back returns
- PASS Road, Hard at work: opens /stop/work, back returns
- PASS Road, Act it out: opens /stop/act, back returns
- PASS Road, Small ones: opens /stop/kids, back returns
- PASS Road, Legends: opens /stop/legends, back returns
- PASS Road, Town life: opens /stop/town, back returns
- PASS Road, Music and moves: opens /stop/music, back returns
- PASS Road, On the farm: opens /stop/farm, back returns
- PASS Road, Landmarks: opens /stop/places, back returns
- PASS Road, Padkos: opens /stop/padkos, back returns
- PASS Road, We say: opens /stop/say, back returns
- PASS Road, every plus adds a deck: the dock offers 17 decks
- PASS Road, plus again takes a deck off: 12 decks left
- PASS Trip tray, Clear: back to Surprise
- PASS Dock, My decks: /decks
- PASS Dock, Teams: /teams
- PASS Dock, Rules: /rules
- PASS Dock, Road: /
- PASS Rules, Nod: the card says Eewa
- PASS Rules, Look up: the card says Aaye
- PASS Rules, Practise with this phone: Nod / Change how far to tilt
- PASS Rules, Set up teams: /teams
- PASS Rules, Change how far to tilt: /settings, back to /rules
- PASS Road, Back up to Oshikango: at the top
- PASS console: no errors or warnings

### Teams and a whole match (390x844, touch)

- PASS Teams, adding the other two: all four play
- PASS Teams, taking teams out stops at two: says it takes two teams
- PASS Teams, name field: the start button uses the new name
- PASS Teams, 3 turns: saved
- PASS Teams, 5 turns: saved
- PASS Teams, 2 turns: saved
- PASS Teams, 1 turn: saved
- PASS Teams, Start with Ouma and co: match starts, road opens
- PASS Halfway page, Pick a stop: /
- PASS Halfway page, End this match, Play on: match goes on
- PASS Halfway page, End this match, End the match: back to choosing teams
- PASS First turn from a stop: Flamingo is next | Pick another stop first | Koeksister. Right | Braai tongs. Right | Peel
- PASS Results, tapping a word switches it: 3 right to 4 right
- PASS Results, Pick another stop first: /
- PASS Halfway page shows the score: Ouma and co, 4 points, turns 4 / Flamingo, 0 points
- PASS Halfway page, Play the same deck again: last turn offers See who won
- PASS Results, See who won: Ouma and co wins
- PASS Winner page, Rematch: same teams, scores at zero, road opens
- PASS Results, next team straight on: Flamingo is next
- PASS Winner page, a draw: It is a draw
- PASS Winner page, New teams: back to choosing teams
- PASS console: no errors or warnings

### Own decks, a round, results and the stop page (390x844, touch)

- PASS Wrong address, Back to the B1: /
- PASS My decks, Write a deck: /deck/new
- PASS Deck editor, name: saved while typing
- PASS Deck editor, Green: leaf
- PASS Deck editor, Blue: sky
- PASS Deck editor, Coral: coral
- PASS Deck editor, Purple: iris
- PASS Deck editor, Yellow: sun
- PASS Deck editor, Add to the deck: The boss is coming, Monday meeting, Free lunch, Printer jam
- PASS Deck editor, no play button under five words
- PASS Deck editor, fifth word: play button appears
- PASS Deck editor, taking a word out and putting it back: 5 to 4 to 5
- PASS Deck editor, Delete, Keep it: still there
- PASS Deck editor, Play this deck: /play
- PASS Ready screen, Leave this round: /deck/new
- PASS My decks, card opens the editor: /deck/own-my27x3oa
- PASS My decks, pencil: /deck/own-my27x3oa
- PASS My decks, plus: on the trip, then cleared
- PASS My decks, play: /play
- PASS Ready screen, Start: lights, then the first word (robot)
- PASS Round, Eewa: Right
- PASS Round, Aaye: Passed
- PASS Round, speed sign pauses: Drive on | End and score
- PASS Roadblock, Drive on: the word is back
- PASS Round, all words used: Right, then results
- PASS Results, Play again: /play
- PASS Roadblock, End and score: /results
- PASS Results, Back to the road: /
- PASS Settings, Start all words over: asks "Start all words over", then "Start words over" clears
- PASS Deck editor, Delete, Delete deck: gone, /decks
- PASS My decks is empty again: shows the first-time page
- PASS Stop, 80 seconds: saved
- PASS Stop, 100 seconds: saved
- PASS Stop, 120 seconds: saved
- PASS Stop, 60 seconds: saved
- PASS Stop, plus: on and off
- PASS Stop, swiping goes to the next one: /stop/legends, and back to /stop/kids
- PASS Stop, play: /play
- PASS console: no errors or warnings

### Keyboard only (1280x800)

- PASS Tab through Road: 33 stops, all with a ring, in this order: Settings, December, Oshikango, 46 words, Add December to the trip, Up north, Ondangwa, 47 words, Add Up north to the trip, Wild animals, Etosha turn-off, 52 words, A
- PASS Tab through My decks: 6 stops, all with a ring, in this order: Write a deck, Road, My decks, Surprise stop, play it, Teams, Rules
- PASS Tab through Teams: 15 stops, all with a ring, in this order: Name of the Oryx team, Oryx is playing. Leave them out, Name of the Flamingo team, Flamingo is playing. Leave them out, Name of the Warthog team, Warthog is playing
- PASS Tab through Rules: 10 stops, all with a ring, in this order: Nod, Look up, Practise with this phone, Set up teams, Change how far to tilt, Road, My decks ...
- PASS Tab through Settings: 6 stops, all with a ring, in this order: Back, Sounds. Robot, answers, Tok and the whistle, Vibration. A buzz for every answer, Play by tapping. Two big buttons, no tilting, Swap the tilt. Look up for ri
- PASS Tab through Stop: 6 stops, all with a ring, in this order: Back to the road, Add Wild animals to the trip, Previous stop, Ondangwa, Next stop, Tsumeb, 60 seconds, Play Wild animals
- PASS Tab through Deck editor: 5 stops, all with a ring, in this order: Back to my decks, INPUT, Yellow, TEXTAREA, Add to the deck
- PASS Enter opens a stop: /stop/wild
- PASS Arrows move between stops: /stop/work and back
- PASS Space plays the deck: /play
- PASS Ready screen explains the keys: Down arrow, up arrow, P
- PASS Enter on Start: Sociable weaver
- PASS Down arrow is right, up arrow passes: Right, Passed
- PASS P pauses and drives on: Drive on | End and score
- PASS Escape pauses, and the round stays put: /play
- PASS Enter on End and score: /results
- PASS Space switches a word on the results: 1 right to 0 right
- PASS A dialog opens on the safe button, keeps Tab inside, Escape closes it: opens on "Leave them", closes, focus back on "Start all words over"
- PASS console: no errors or warnings

### Production build

- PASS Production build: road, stop, ready, round, results, road: Lion, Tortoise, Hornbill, Black rhino: 2 right
- PASS Production build: My decks
- PASS Production build: Teams
- PASS Production build: Rules
- PASS Nothing is asked from anywhere but this computer: 50 requests, 0 elsewhere
- PASS console: no errors or warnings

### Production build, a screen that breaks

- PASS A screen that breaks shows Flat tyre: Flat tyre, decks and scores are safe
- PASS Back to the road, even while that screen is still broken: the road, with all 17 stops
- PASS A broken round also ends on the road: back on the road
- PASS Afterwards everything works again: /stop/padkos
- PASS console: no errors or warnings

### Production build, a phone that is full

- PASS Nothing is said before something fails
- PASS Phone full: Settings says so: This phone is not saving
- PASS Phone full: the switch still works
- PASS Phone full: Road says so
- PASS Phone full: My decks says so
- PASS Phone full: Teams says so
- PASS Phone full: the deck editor says so
- PASS Room again: the next save clears the message: saved, message gone
- PASS console: no errors or warnings

### Production build, storage switched off in the browser

- PASS Storage switched off in the browser: the road still opens and says it cannot save: This phone is not saving
- PASS and a round can still be played: /results, 2 right
- PASS console: no errors or warnings

### Stopping a round (844x390, touch)

- PASS a cross is on screen during the lights and goes back: Start | Leave this round
- PASS a cross is on screen beside the word: Drive on | End and score | Leave, no score
- PASS Drive on: Klap
- PASS stopping during the second lights keeps the round: Drive on | End and score | Leave, no score
- PASS Leave, no score: /stop/kasi
- PASS End and score: /results
- PASS console: no errors or warnings


### Motion, phone (390x844)

- PASS stickers on screen are moving: 6 of 6
- PASS phone: drives through every stop going down, and back up: 17 stops, off screen 0 (), December > Up north > Family matters > Wild animals > Hard at work > Act it out ... Wild animals > Family matters > Up north > December
- PASS circles on a stop pulse: 227 to 256 px
- PASS console: no errors or warnings


### Motion, small phone (320x568)

- PASS small phone: drives through every stop going down, and back up: 17 stops, off screen 0 (), December > Up north > Family matters > Wild animals > Hard at work > Act it out ... Wild animals > Family matters > Up north > December
- PASS console: no errors or warnings


### Motion, phone on its side (844x390)

- PASS phone on its side: drives through every stop going down, and back up: 17 stops, off screen 0 (), December > Up north > Family matters > Wild animals > Hard at work > Act it out ... Wild animals > Family matters > Up north > December
- PASS console: no errors or warnings


### Motion, desktop (1280x1000)

- PASS desktop: drives through every stop going down, and back up: 17 stops, off screen 0 (), December > Up north > Family matters > Wild animals > Hard at work > Act it out ... Wild animals > Family matters > Up north > December
- PASS console: no errors or warnings


### Motion switched off in the system

- PASS reduced motion: nothing loops: 0 loops
- PASS reduced motion: drives through every stop going down, and back up: 17 stops, off screen 0 (), December > Up north > Family matters > Wild animals > Hard at work > Act it out ... Wild animals > Family matters > Up north > December
- PASS console: no errors or warnings

### Browse by category (summary, 25 December 2026, Google Chrome)

34 passed, no console errors, no touch target under 44. The step by step output was not kept.

- 390x844, touch (15): the way in from the road, each of the ten categories opens a round and leaving returns to the page, back button, back button when opened from a link, all four dock items.
- Mixing (9): all ten picked, tray never covers the last card, taking one off, Clear, a category mixed with a road deck, 30 cards without a repeat, results, words left counts down on that category only. The first run failed two of these because the test tapped during the answer splash. It passed once the test waited.
- Teams (3): a team turn from a category scores, and the next team gets the same category.
- Keyboard, 1280x900 (4): Tab reaches all 20 controls in order with a focus ring, Space picks, Enter plays, Escape goes back.
- Motion (3): all ten stickers move, and none do with reduced motion.
- Looked at in 320x568, 390x844, 844x390 and 1280x900.

### New cards for the categories (26 December 2026)

- PASS: types, lint and 59 tests, browser, iPhone and Android builds.
- PASS: production build in the desktop app's browser pane. All ten counts, one card at 844x390, eight Celebrities cards and a round of five mixed categories (20 cards, no repeat) at 568x320, no console messages.
- NOT RUN: the full browser click-through from 25 December (only words and labels changed), a real phone.
