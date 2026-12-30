# Checks

Last full run: 30 December 2026, in Google Chrome on a Mac, on the finished browser version, with phone sizes, touch, keys and a pretend tilt sensor. On a real phone only the tilt has been tried: the owner played with it on 25 December 2026 and said it works. On 27 December the version before After dark opened on the owner's iPhone in Expo Go, without an error in the log. **Nothing else has been checked on a phone, iOS Simulator or Android emulator.**

| Check | Result |
| --- | --- |
| Types, lint, 129 tests (`npm run check`) | PASS |
| iPhone, Android and browser versions build | PASS |
| Every screen and every kind of control, 234 steps: the 208 from before Two combis, and 26 for it (`npm run test:screens`) | PASS |
| 27 screens photographed and looked at, one by one: 390x844, 320x568, 844x390 and 820x1180, and with a pretend notch and bottom line at 393x852 and 852x393 | PASS after the repairs below |
| The stop somebody has just picked stays above the trip tray, on four phone sizes, three of them with a pretend bottom line | PASS, at least 65 px clear |
| axe 4.13, a scanner for accessibility mistakes, on 21 screens, in the groups Adults, Kids and After dark | PASS on 20. On a stop it says that the keyboard cannot reach the part that swipes. The arrow keys do that instead, see "Keyboard" |
| Taps, keys, typing and going back at random, by eight pretend players: 1,842 moves on the version before After dark, and 1,074 in After dark | PASS, no crash, no dead end, nothing wider than the screen |
| What was saved is broken or of the wrong kind | PASS: Eewa opens and a round can be played |
| "Skip to the road" from Rules 48 times and "See who won" 44 times, on a slowed computer too: always the right page | PASS in the browser |
| Checks on GitHub (`.github/workflows/checks.yml`) | NOT RUN. The first push on 27 December did not start them: GitHub reports a billing lock on the account |
| Every card, played to the end in all 22 decks, the six decks of After dark and 10 categories, 3,576 showings at 844x390 and again at 568x320 (`npm run test:cards`): whole, inside the screen, at least 51 px high at the small size, no word twice, the right meaning under the word (20 px or more, clear of the clock and buttons) and again on the results | PASS |
| A round by nodding, with a pretend sensor that reports like Android and like an iPhone, four times over | PASS |
| The opening: photographed at thirteen moments at 390x844, and its last picture at 320x568, 844x390 and 1280x800. Shown once, skipped, and shown again from Rules | PASS in the browser. Sound and vibration in it: NOT RUN |
| Groups: an age is asked once, under 18 sees and is told of Family and Kids only, an adult group put into the storage by hand is not used, Settings asks again | PASS |
| After dark: dark everywhere, headlights, six decks, a sip or dare after a round, and the day comes back with another group. Looked at in 390x844, 320x568, 844x390 and 820x1180, and with 150% text on the two phones | PASS in the browser. On a phone: NOT RUN |
| Results cannot be changed after a round | PASS |
| Raw cards and sip or dare tried by a real group | NOT RUN |
| Two combis: whole races played by a script and photographed at 390x844, 360x740, 320x568 and 844x390, in the day and After dark, with 150% text at 390x844 and 360x640, and without motion | PASS in the browser after repairs |
| Two combis: its own short cards. No doubles, none over four words, one from each subject in 40 turns for each of three groups, nothing for adults in Family or Kids | PASS |
| Two combis: the word stickers that replaced the box, photographed at 390x844, 360x640, 320x568, 844x390 and, After dark, 390x844 and 800x1200 | PASS in the browser after repairs |
| Two combis: axe, a pretend notch, random taps, and a screen reader. The rows about those are from before it | NOT RUN |
| Two combis: swiping with a real finger, and how the sound for wrong sounds on a phone | NOT RUN |
| Two combis on a phone, or played by people. How long a race takes, and whether six words in 45 seconds is the right number | NOT RUN |
| Family: no After dark on the road or by its address, and a picked adult deck does not play. The marks themselves are tested in `tests/decks.test.ts` | PASS |
| The nodding game with a pretend sensor (Android only) and by button | PASS in the browser. On a phone: NOT RUN |
| The result as a picture: drawn and handed to the browser's share sheet | PASS in the browser. The phone version uses other code and is NOT RUN |
| The combi driving at five window sizes: 60 frames a second, 95 of 100 frames within 16.8 ms, never off screen | PASS, measured before the evening of 26 December and not again since. On its side (844x390) it leaves the screen for 12 frames in one hard fling, accepted |
| Reduced motion: no loop runs, the combi still follows the page | PASS |
| Pages behind a round stand still | PASS in the browser, where they are not drawn at all. NOT RUN on a phone |
| Typing in a deck of 200 words on a computer slowed down six times: 44 ms a letter | PASS |
| Works with the security rule on, and in its stricter form in the finished version: sound, own decks, results. Live reload with the rule for developing | PASS |
| Nothing is asked from another address | PASS |
| Phone build: no microphone, storage, activity or background sound, no connections without encryption, marked as a game for Android | PASS (read from the generated settings) |
| Contrast: by day the lowest text is 5.7 to 1. A test holds both looks to 4.5 to 1 (`tests/look.test.ts`) | PASS |
| Real phone, tilt (the owner's own, model not noted) | PASS, reported by the owner on 25 December |
| Real phone: sound, vibration, turning the screen, the new driving, speed | NOT RUN |
| iPhone turned the other way round between two rounds | NOT RUN, needs a phone |
| iOS Simulator (none installed), Android emulator (none installed) | NOT RUN |
| VoiceOver and TalkBack | NOT RUN |
| Text at 115, 135 and 150%, on four phone sizes from 320x568 to 390x844 | PASS after the repairs below, in a copy of the browser version made for this, because a browser does not pass the setting of the phone on. On a phone: NOT RUN |
| Text above 150% | Not offered. Text stops growing there, because small phones have no room left. The big words fill the screen already, and a browser can still enlarge the whole page |
| Local words read by people who speak the languages | NOT RUN |

## Found and fixed on 30 December 2026

All in Two combis, before anybody played it.

- The winner's combi was drawn in Oshikango instead of Noordoewer.
- A word sticker falling onto the pile passed over the X and the speed sign, and a tap there in the first moments let that word out. The falling part takes no taps now, and a browser step checks it.
- On a 320 px phone a word with a long meaning became too small to read.
- An animal parked in the first or last town covered its name.
- After a reload, Back in the race went to the road instead of to Teams.

## Found and fixed on 27 December 2026

- Saved decks and scores that the phone failed to read at the start were written over by the next change. Nothing is written over them now until they were read or set aside.
- A word could still be dealt, and used up, in the moment after the time ran out, or after a pause at the very end.
- Words typed but not added did not count towards the five a deck needs, so Play stayed away.
- A stop could stay behind the bottom bar on a phone with a line at the bottom edge. Tried with a pretend line in the browser, NOT RUN on such a phone.
- The server for the browser checks stopped on an address it could not read.

In a last round over the whole app, the same day:

- On a phone, a swipe to the next stop could make the page jump under the finger. It was told its opening place again with every stop. Read from the code of the phone version and tested in the browser, NOT RUN on a phone.
- Sharing the result did nothing when Safari found the tap too long ago. The picture is saved instead.
- The only button of Wrong turn and Flat tyre lay below the screen when a phone was held sideways in its browser, and the page did not scroll.
- The trip tray cut its own words on phones narrower than 390.
- With large text, half of Start was out of view, names on the road and in the tray were cut, the last lines of a stop ran into the dots, and text boxes grew without end.
- Skip, in the opening, lay under the notch when a phone was held sideways in its browser.
- Messages that appear by themselves ("Time up", "1 already in the deck") were not told to VoiceOver and TalkBack. Questions and lists that open over a page had no name, and pages had no parts to jump between. NOT RUN with either of the two.
- Words copied from a website could bring hidden characters along, and then the same word counted twice.
- The finished browser version still allowed code made out of text, which only live reload needs.

With the four groups, the same day:

- "After dark" broke in two on its card on the smallest phone.
- Two stretches of the night road had the same name for the drawing code. It could have mixed them up when the group changed.
- With large text the lines under the title and the buttons ran into the combi, by day as well. The road starts lower now when text is larger.
- The box for the age was empty, without a word saying what goes in.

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

## Security (27 December 2026)

No secret, personal detail or network call was found in the app or in the history of this repository. The app sends nothing. The phone itself may: if its owner lets Android make backups, saved teams and decks are in there. An iPhone leaves them out.

`npm audit` names two high and five moderate problems in building tools. None of that code is in the browser, iPhone or Android version, and the offered repair would put the app back to an old version of Expo, so do not run `npm audit fix --force`.

## Delivery gate (antislop)

**Hard gate**

- R-02 PASS: no em dash in the app, its settings or its notes.
- R-03 PASS: nothing overflows and no control is under 44 px on eleven pages at eight sizes. The one button of a dead end is in sight on a phone lying on its side. Names on the road are whole and clear of their button at nine widths, from 320 to 768.
- R-17, R-18, R-36 PASS: the only numbers are word counts from the decks. No reviews, users or claims.
- R-23 PASS: the look follows the owner's two references. The owner chose the app icon, Tok winking, from three drawings on 25 December 2026. Looked at in iPhone, round, square and one-colour shapes; not yet on a real home screen.
- R-24 PASS: all five dock items open a page.
- R-25 PASS: ink on the five colours 6.3 to 12.0, white on ink 18.3, ink on the red screen 5.7.
- R-26, R-35 PASS in Chrome: 234 steps, listed below. On a phone only the tilt has been tried.
- R-27 PASS: first use, no decks yet, too few words, asking for motion, motion refused, paused, no words left, time up, wrong address, broken screen, phone not saving.
- R-28 PASS: there is no FAQ.
- R-32 PASS: see "Keyboard".
- R-33 PASS: no script rewrites the app.
- R-34 PASS: two looks, bright and After dark, both looked at on every page and tested for contrast.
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
- R-21 PASS: dark only in After dark, with the reason in `DESIGN.md`.
- R-29 PASS: five colours, one per stretch of road, one at a time on screen.

## Every step

### Stop pages

- PASS 30 seconds: 30
- PASS 100 seconds: 100
- PASS 120 seconds: 120
- PASS 60 seconds: 60
- PASS plus on and off: 0
- PASS swiping goes one stop on: /stop/up-north
- PASS the swipe leaves the opening position alone: 0
- PASS Play opens that stop: /stop/up-north
- PASS a stop that does not exist goes to the road: /
- PASS no errors, and nothing asked from anywhere else: 52 requests

### Categories

- PASS all 10 open a round, and leaving returns: 10 opened
- PASS every plus works, and Clear: 0
- PASS back, opened from a link: /
- PASS no errors, and nothing asked from anywhere else: 53 requests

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

### One card, two ways in

- PASS a category leaves out what its stops have shown: Sho da
- PASS and the stop knows it has been shown: All words seen
- PASS no errors, and nothing asked from anywhere else: 48 requests

### Two combis

Twenty-six steps: the way in from Teams, changing the animals, the start line, six passengers, taking a tap back, the pause that hides the words, number keys, swiping left and right and a nudge that is too small, arrow keys, ending a turn early, the roadblock (up, down, once), leaving half way, closing the app, ending the race, winning, the rematch, the first game unchanged, 45 seconds on a real clock, two raw cards in each turn and the dare for the team behind in After dark, only easy cards for Kids, and no errors or outside addresses in any of them.

### Kids

- PASS the road is short and easy: decks of easy words
- PASS the end of the road goes back to its own first town: Back up to Oshikango
- PASS categories hold easy cards too: Browse by category
- PASS no errors, and nothing asked from anywhere else: 44 requests

### Ages and groups

- PASS somebody who had the app before is asked their age once: How old are you?
- PASS nothing typed is not an age: as a number
- PASS a child who had it on Adults has to choose again: Family,Kids
- PASS no word about the other groups on the road: /
- PASS an adult group put in by hand is not used: /welcome
- PASS Settings asks the age again: Adults,After dark,Family,Kids
- PASS a picked deck for adults waits until adults play again: 21 decks
- PASS it is remembered: family, true
- PASS no errors, and nothing asked from anywhere else: 111 requests

### After dark

- PASS the app is dark, with the headlights on: headlights
- PASS all 6 raw stops open: 6 opened
- PASS a round ends with sip or dare, and another one is another one: Whoever has the wildest gallery: sip. Or the dare: show your fifth photo, or describe it.
- PASS Family brings the day back: rgb(255, 255, 255)
- PASS no errors, and nothing asked from anywhere else: 60 requests

### Road and dock

- PASS the page refuses code made out of text: false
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
- PASS no errors, and nothing asked from anywhere else: 121 requests

### The first time

- PASS the opening comes first: EEWA
- PASS the steps lead to the road: /
- PASS it does not come back: /
- PASS Rules shows it again, and Skip leaves: /
- PASS Skip still asks the age and who is playing: family
- PASS no errors, and nothing asked from anywhere else: 116 requests

### The nodding game

- PASS with the phone: nod, look up, nod is a local: You nod like a local
- PASS by button, one wrong, is a tourist: 2 out of 3
- PASS Next goes on: Pick your animal
- PASS no errors, and nothing asked from anywhere else: 61 requests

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

### Wrong addresses

- PASS unknown page: /
- PASS with the phone on its side, the way back is in sight: from 269 to 325 in a window of 390
- PASS /play with nothing to show: /
- PASS /results with nothing to show: /
- PASS no errors, and nothing asked from anywhere else: 92 requests

### A screen that breaks

- PASS says so instead of going blank: This screen stopped working
- PASS with the phone on its side, the way back is in sight: from 266 to 322 in a window of 390
- PASS it leads to the road, also while that screen is still broken: Pick a stop
- PASS and so does a round that breaks: Pick a stop
- PASS no errors, and nothing asked from anywhere else: 62 requests

### Every width of the trip tray

- PASS 320 wide, one to three decks: every line whole
- PASS 360 wide, one to three decks: every line whole
- PASS 375 wide, one to three decks: every line whole
- PASS 390 wide, one to three decks: every line whole
- PASS no errors, and nothing asked from anywhere else: 88 requests

### A round by nodding

- PASS starts by itself on the forehead: Op daai in a new car
- PASS nod is right: 1 right
- PASS look up passes: 1 right
- PASS staying down counts once: 2 right
- PASS leaving: /stop/kasi
- PASS lights put out by hand stay out until the phone was lowered: Gooza on the dance floor
- PASS practice on the rules page is silent during a round: no answer heard
- PASS no errors, and nothing asked from anywhere else: 61 requests

### A full phone

- PASS silent while saving works: false
- PASS says so, and the switch still works: false to true
- PASS gone after the next save that works: gone
- PASS no errors, and nothing asked from anywhere else: 24 requests

### Saving switched off

- PASS opens like the first time: Pick a stop
- PASS the road says so: This phone is not saving
- PASS a round counts all the same: 1 right
- PASS no errors, and nothing asked from anywhere else: 50 requests

### A round by tapping

- PASS two quick taps on Play open one round: 1 opened
- PASS the lights, then a word: Gees in the stands
- PASS right and pass: Laughing at a moegoe
- PASS stop, and drive on to the same word: Laughing at a moegoe
- PASS the speed sign stops the clock too: 59 seconds, standing still
- PASS another app in front keeps it stopped: Roadblock
- PASS End and score: 1 passed
- PASS tapping a word changes nothing: 2 answers stay
- PASS no sip or dare outside After dark: false
- PASS a word put away does not come back until it is let back: Laughing at a moegoe
- PASS Play again: /play
- PASS Leave, no score: /stop/kasi
- PASS stopping the lights goes back to the start page: /stop/kasi
- PASS the clock runs out and shows the results: /results
- PASS no errors, and nothing asked from anywhere else: 41 requests

### Keyboard

- PASS arrows walk between stops: /stop/wild
- PASS Tab reaches everything, each with a ring: 6: Back to the road, Add Wild animals to the trip, Previous stop, Omuthiya, Next stop, Tsumeb, 60 seconds, Play Wild animals
- PASS Enter on Play, Enter on Start, arrows answer: 1 passed
- PASS Escape closes a question: opens on the safe button, closes
- PASS no errors, and nothing asked from anywhere else: 50 requests

### Movement switched off

- PASS nothing loops on /: 0 loops
- PASS nothing loops on /stop/december: 0 loops
- PASS nothing loops on /categories: 0 loops
- PASS nothing loops on /teams: 0 loops
- PASS nothing loops on /rules: 0 loops
- PASS the combi still follows the road: /stop/coast
- PASS no errors, and nothing asked from anywhere else: 130 requests

### Sound

- PASS lights and answers are heard: 4 played
- PASS no errors, and nothing asked from anywhere else: 31 requests

### Movement

- PASS something moves on /: 5 loops
- PASS something moves on /stop/december: 8 loops
- PASS something moves on /categories: 10 loops
- PASS something moves on /decks: 4 loops
- PASS something moves on /teams: 2 loops
- PASS something moves on /rules: 4 loops
- PASS pages behind a round stand still: 4 on the round, 0 held behind it
- PASS no errors, and nothing asked from anywhere else: 149 requests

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
- PASS second turn, as many right as the other team: See who won
- PASS a draw: draw
- PASS the result can be shared as a picture: 239 kB
- PASS a browser that refuses to share saves the picture instead: eewa-result.png
- PASS tie-breaker: 30 seconds each, then a winner: Ouma and co wins
- PASS Rematch starts at nothing: 0,0
- PASS End the match goes back to choosing teams: Who plays
- PASS no errors, and nothing asked from anywhere else: 285 requests

### A round by nodding, iPhone

- PASS starts by itself on the forehead: Oshakati Mambo
- PASS nod is right: 1 right
- PASS look up passes: 1 right
- PASS staying down counts once: 2 right
- PASS leaving: /stop/kasi
- PASS lights put out by hand stay out until the phone was lowered: Big spender buying a round
- PASS practice on the rules page is silent during a round: no answer heard
- PASS no errors, and nothing asked from anywhere else: 61 requests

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
