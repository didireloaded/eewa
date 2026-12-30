# Eewa design brief

Forehead charades about Namibia. One person holds the phone on their forehead, everyone else acts the word out. Nod when you get it (Eewa), look up to skip it (Aaye).

## Direction

- **Product.** A party game for Namibian families and friends in the same room, on one phone, with no internet.
- **Character.** Loud, glossy, cheeky.
- **World.** The B1 from Oshikango to Noordoewer, as a table of toys: china bags, a wire car, a loaded combi.
- **Moments.** The giant word during a round. The sticker waiting at each stop on the road.
- **Signature.** Tok, a toktokkie beetle. Real toktokkies tap the ground to talk to each other, so Tok taps through the last ten seconds of every round.

- **Logo.** EEWA in Anton with Tok standing in front, feet below the letters. The home screen, the opening and `assets/logo` all use the same pose and proportions. The app icon stays Tok winking.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

Look taken from two references the owner chose on 2026-12-24: candy colour fields fading to white, very large condensed black capitals, 3D characters with a white sticker edge, translucent rings behind one object, a black dock with white circles. We keep those qualities and none of their characters, badges or layouts.

## Who and where

Three to ten people, all ages, often outside in the sun or around a braai at night. The phone is read from two to four metres away. One hand is usually holding something else.

Top tasks: pick a stop and play within two taps, read the word from across the room, know the score.

## The first time

Asked for by the owner on 26 December 2026. On an empty yellow screen Tok falls out of the sky and lands, looks up, and the word EEWA falls on top of him. He pushes it up and comes out in front, and that is the logo. It takes three seconds (`src/screens/welcome/opening.tsx`). Then it asks how old you are and who is playing (see below). Short steps follow: phone on the forehead, nod or look up, a nodding game, teams, the road. In the nodding game Tok gives three tries, about twenty seconds, and says whether you nod like a local or like a tourist. Skip leads to those questions if they have no answer yet, and to the road after that. The opening is shown once, and Rules can show it again. With reduced motion the logo is simply there.

## Who is playing

Four groups, asked for by the owner on 27 December 2026. The opening first asks "How old are you?" and does not say what the answer unlocks. The phone keeps only "18 or older" or "under 18", never the age, and nothing is sent. It is a question, not a lock: somebody can type another number, and Settings can ask again.

- **Adults**, 18 and older: every card, the raw ones all at the After dark stop on Eveline Street.
- **After dark**, 18 and older: only the raw cards, in six decks on a road of their own, and a sip or dare after each round.
- **Family**, everybody: no card marked `18+` on any page, and no After dark stop. Could you read it out in front of Ouma?
- **Kids**, everybody: short words that are easy to act.

Under 18, the first two are not shown or mentioned anywhere. An old choice for adults does not count until the age is known. A deck already picked waits until a group that may have it plays again. The left button under the title on the road changes the group at any time.

## After dark

The app goes dark, so that everybody in the room sees that the game has changed: night over the B1, stars, and the combi drives with its headlights on. The stickers stay bright. The same five hues are deep instead of bright, so a deck still has the colour of the whole screen, and the word is light on dark.

Sip or dare is one card for the group after a round with at least one answer. Somebody sips, or does the dare. It is called that, and not a drinking game, any drink counts, and the card says water does too.

## After a round

The list shows what happened and cannot be changed, so nobody argues with the phone (the owner, 27 December 2026). Only the crossed-out eye can be pressed. It keeps a word away for good.

## Teams

Two teams is the usual way to play charades. Two to six can play, each as an animal: oryx, flamingo, warthog, seal, lion, leopard, cheetah, elephant, rhino or buffalo. They take turns in the order they were added. Before a round the animal of the team that is up fills the screen, so nobody has to ask. A draw can be settled with a tie-breaker: one more turn of 30 seconds for each team in the lead, and only those points count. The result can be sent to a group chat as a picture.

## Two combis

The second game, asked for by the owner on 29 December 2026: one app, the first game unchanged, no server and no internet. It has one door, a card at the bottom of Teams, because it is for two teams. It shares the animals and names, the cards of the group that plays, the B1 and the look. It keeps its own race in its own place on the phone, and a match on Teams never notices it.

- **A turn.** The phone is held upright in the hand, not on the forehead. The six words are stickers piled on the roof of the team's combi, straight on the colour of the screen, with the road and both counts at the bottom. The first version was a combi from above drawn as a box; the owner did not like it and chose the stickers from three pictures on 30 December 2026. One player describes them in any order for 45 seconds. A sticker swiped left is right: green, a bright sound, and it flies off. Swiped right it is wrong: red, a low sound, and it stays on the pile. The owner chose these sides. A tap is right too, a tap on an answer takes it back, and both counts stay in sight. All six answered ends the turn. The other team listens and is the judge.
- **Its own cards.** Names and slang to explain, never a sentence to say back. The owner asked for this on 30 December 2026, because the scenes written for acting made the race slow and boring. Each turn takes one card from each subject: people, music, places, food, street talk, and headlines with scandals. After dark swaps places and food for two raw ones; Adults have all eight. Kids keep their easy cards. Behind a roadblock the words are animals, jobs and short actions, because nobody can act out a bank.
- **The road.** All 21 towns on one screen, in three lines, north at the top. It runs from one side of the screen to the other, because the owner found the first one too small. One stop for every passenger who got out. Both combis are white, so the animal rides beside its own.
- **Roadblock.** Each team has one in the whole race. The team that waits puts it up before the words are shown, and the turn is red: act, do not say a word.
- **The end.** The first combi in Noordoewer wins at once. In a rematch the other team starts, because going first helps a little.
- **After dark.** Once both teams have had their turn, the one that is behind gets a sip or dare, from a list made for teams.
- Closing the app loses nothing but the turn that was running. That team gets six new passengers.
- Not built: a hitchhiker (one harder word worth two stops), and playing far apart with a shared number plate.

## Colour

Namibia's flag colours turned up to toy brightness. Each region of the road owns one. Rundu and Katima share the green of Otavi, where the B8 leaves the B1. The coast shares the blue of Okahandja, and Lüderitz the coral of the south.

| Token | Value | Used for |
| --- | --- | --- |
| sun | `#FFCB2E` | The north, Eewa brand, home, settings |
| leaf | `#9BE15D` | Tsumeb to Otjiwarongo, rules |
| sky | `#4E97FF` | Okahandja to Rehoboth, the coast, teams |
| coral | `#FF7A75` | The south |
| iris | `#9A94FF` | Decks people make themselves |
| ink | `#17131F` | Text, dock, a passed word |
| paper | `#FFFFFF` | Cards, sticker edges, buttons |
| go | `#1FC46B` | The robot's green light: a right answer |
| halt | `#FF5147` | The robot's red light: time is up |
| alarm | `#C4232B` | Speed sign rings, and delete on white |

Bright is the look for everybody. Dark is not a setting: it belongs to After dark and says that the grown-up cards are out. Its colours are `night` in `src/theme/tokens.ts`, and a test holds text in both looks to 4.5 to 1. By day, people recognise a deck by the colour of the whole screen, and a word on a forehead has to be readable in sunlight and next to a braai at night.

By day, text on every colour is ink, never white, because white fails contrast on all of them. White text appears only on ink. Right and time up have their own colours, so the flash is visible on a green or coral stop too.

## Type

- **Anton** for words, headings and numbers, always capitals. It is condensed and heavy, so a long word stays readable from across a room.
- **Figtree** for everything else, 400, 600 and 700. Nothing below 13.

Sizes: 13, 15, 17, 20, 28, 40, 56, 80. The game word is sized to fill the screen from Anton's own letter widths.

## Space and shape

4px grid: 4, 8, 12, 16, 20, 24, 32, 40, 56. Page edge 20. Targets at least 48.

Radius: 28 for cards and sheets, 16 for fields, full circles for icon buttons. Pills are only for actions: ink for the main one, white for the other. Choices, fields and cards are never pills.

Shadow: one soft neutral shadow, only on things that sit above the page (dock, sheets).

## Screens that are small, sideways or notched

- The page is never wider than 520, so on a tablet or a computer it stays a column. Rounds use the whole screen.
- A round is always sideways. Phones turn the screen themselves. A phone browser held upright cannot, so there the picture is turned (`play/stage.tsx`).
- Headings are sized to their longest line (`sizeFor`), so they never break in the middle on a 320 px phone.
- On the road a phone narrower than 390, or one with large text, has no room for a town beside its plus. There the plus gets a line of its own, at the outer edge and away from the combi.
- Text follows the setting of the phone up to one and a half times. Where text needs the room, the picture beside it gets smaller. The big Anton words do not grow, they fill the width already.
- The two pages with only one way out (Wrong turn, Flat tyre) share one layout, `dead-end.tsx`, that keeps the button in sight on a phone lying on its side.
- One big word (Eewa, Aaye) may have a sticker standing in front of it. A line of two or more words never does: the sticker would hide a letter, so it stands below.
- Checked at 320x568, 360x640, 390x844, 430x932, 768x1024, 1280x800, and sideways at 568x320 and 844x390. The road rows also at 344, 375, 402 and 412 wide. With a notch: 393x852 and 844x390, on 25 December 2026.

## Navigation

The road is home. It is the B1, and it stays one road: three stops carry a small sign with the number of the road that leads there (B8, B2, B4), so people from Katima to Lüderitz find themselves without a map full of side roads. The dock holds Road, My decks, a play button, Teams and Rules. The play button says Surprise me until decks are picked with their plus sign, then it plays those decks mixed. Find a town, under the title, lists every stop and drives the combi there. A stop opens full screen and swipes to the next one. Browse by category, top left on the road, opens the same cards sorted into ten subjects. It is a second way in: a category plays, mixes and counts words like a deck, and no card is copied. Back always returns to the same place on the road, also when the stop was opened from a link.

## Motion

The owner's rule (25 December 2026): there is always some motion on screen. It outranks the usual advice against motion that loops. So it has to stay small, and it has to belong to the thing that moves.

- The combi drives as the road scrolls. It has an engine, so it pulls away, keeps up, and brakes into the next parking place instead of sticking to the finger. A hard fling makes it hurry, never jump. It turns through the bends as a real van does (sixty views of the same model), leans on its springs, and swings round when you scroll back up. The circles light up behind the stop it is heading for, and the sticker there hops out of the way.
- A page that lies behind a round, a stop or the settings stands still, and so does the combi's engine. The phone has better things to do.
- Every sticker moves the way the real thing would: the tree sways, the tyre rocks, the taxi idles, the concertina breathes. One table, `src/components/moves.ts`. On the road only the ones near the screen move.
- The circles beat like a toktokkie: two taps and a rest, from the middle outwards. The same circles sit behind the word in a round.
- Tok taps once a second in the last ten seconds, twice a second in the last five and four times in the last two.
- The countdown is a robot (traffic light): red, amber, green.
- Right floods the screen green, pass floods it black, so the people acting see it too.
- Everything else is a quick press or fade. One easing curve, 120 to 320 ms. Reduced motion stops every loop, and the combi moves without driving.
- A round can always be stopped: a cross in the corner during the lights and beside the word opens the roadblock, with drive on, end and score, or leave with no score. It never leaves at once, because the phone is on somebody's forehead.

## What the app asks of a phone

Nothing. No account, no internet, no microphone, no storage permission, no background sound. Sharing a result opens the phone's own share sheet, which needs no permission. `app.json` switches off what the libraries would add by themselves. Only a browser on an iPhone has to ask before it can feel the tilt, and people can choose to tap instead.

Teams, scores and decks stay on the phone. If its owner lets Android make backups, they are in that backup as well. An iPhone leaves them out, so decks of your own do not come along to a new iPhone.

## Rules that came from other players

Reviews of the app this is based on complain about repeated words, missed tilts, words nobody can act, words nobody knows, and paid decks. So:

1. A word does not come back until its whole deck has been shown, even after the app is closed. That goes for the card, wherever it turns up: one shown in Kasi talk counts as shown in Namibian slang too. Words somebody wrote are counted apart. The crossed-out eye on the results puts a word away for good, and Settings brings them back.
2. Tilt learns how your forehead slopes, has three strengths, can be swapped, can be practised, and can be turned off for tapping.
3. Every word has to be something you can act, sing, draw in the air or describe.
4. Local words carry a one-line meaning, under the word during the round so the people acting know what it is, and on the results list. For a song that line is who sings it.
5. Every deck is free and works offline.

## Avoid

Flags as decoration, tribal pattern borders, safari clichés as background, emoji, exclamation marks, fake player counts, beer brands, jokes about a particular people.

## Reasons for the main choices

- Road map instead of a deck grid: it is a place people know and argue about, and no other charades app could use it.
- Capitals in Anton: legibility at distance.
- Ink text only: contrast on bright colour, in sunlight.
- Real colour fields: guests recognise a stop by colour before reading it.
- 3D stickers: modelled in Blender for this app (`art/`), so they share one light and belong together.
- Tok's winking face as the icon: he knows the word and may not say it. Made by `art/icon.py`; Android gets a smaller Tok so a round icon never cuts his antennae.
