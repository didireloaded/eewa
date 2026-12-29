/**
 * One card for the whole group after a round in After dark: who it is for, and the dare for
 * whoever would rather not sip. Any drink counts, water too. Nobody has to undress, touch
 * anybody, call a stranger or drink more than a sip.
 */
export type Sip = { id: string; who: string; dare: string };

const LINES = [
  'Everybody who texted an ex this month | Read your last message to them out loud',
  'The last one to arrive tonight | Do your walk of shame across the room',
  'Whoever has the most unread messages | Let the group pick one for you to open',
  'Everybody who has kissed somebody in this room | Point at them on three',
  'Whoever is single and says it is by choice | Sell yourself to the group in ten seconds',
  'Everybody who has lied about their age | Say your real one, loudly',
  'Whoever checked their phone during the round | Hand it to the person on your left for one round',
  'Everybody who still knows an ex\u2019s number by heart | Say the last three digits',
  'The one with the lowest battery | Imitate your phone dying',
  'Everybody who has been thrown out of a bar | Act out how it went',
  'Whoever got the fewest right tonight | Let your team give you a new name until midnight',
  'Everybody who has faked being sick for work | Do the voice you used on the phone',
  'The oldest one here | Do the dance you did when you were eighteen',
  'The youngest one here | Give the oldest one advice about love',
  'Everybody who has dated two people at once | Explain the time table',
  'Whoever spent the most this weekend | Say the amount, or show your sad bank face',
  'Everybody who has cried in a club toilet | Show the cry',
  'Whoever snores | Prove it, with sound',
  'Everybody wearing old underwear | Describe it like a car for sale',
  'Whoever last said I am on my way from the shower | Say it again so that we believe you',
  'Everybody who has gone home with the wrong shoes | Swap one shoe with somebody',
  'Whoever is most likely to marry for money | Propose to the richest one here',
  'Everybody who has peed behind a bakkie | Show how you kept a lookout',
  'Whoever has a hidden folder on their phone | Say the name of the folder, nothing more',
  'Everybody who has been a side piece without knowing | Do the face from when you found out',
  'Whoever is the worst driver here | Park an invisible bakkie, with comments',
  'Everybody who has kissed somebody for free drinks | Flirt with the nearest chair',
  'Whoever owes somebody here money | Pay it, or sing for it',
  'Everybody who has sent a message to the wrong person | Tell us who, or what',
  'Whoever looks the most sober | Say Otjiwarongo five times, fast',
  'Everybody who has stalked an ex\u2019s new partner online | Tell us one thing you found',
  'The best dancer here, by vote | Dance with no music for ten seconds',
  'The worst dancer here, by vote | Teach the group your move',
  'Everybody who has said I love you by accident | Say it to the person opposite you',
  'Whoever slept the least last night | Tell a bedtime story in three sentences',
  'Everybody who has woken up not knowing the house | Act out the first ten seconds',
  'Whoever has the wildest gallery | Show your fifth photo, or describe it',
  'Everybody who has eaten somebody else\u2019s leftovers in secret | Confess whose',
  'Whoever is most likely to be late for their own funeral | Give your own farewell speech',
  'Everybody who has blocked somebody and looked again | Do your most innocent face',
  'Whoever talks in their sleep | Say something you would never admit',
  'Everybody who has used a fake name at a party | Introduce yourself with it',
  'Whoever last bought something online after midnight | Sell it to the group',
  'Everybody who has a type | Describe it in three words',
  'Whoever is most likely to text their ex tonight | Give your phone to a friend for one round',
  'Everybody who has practised a kiss on their own arm | Show the technique on an orange, or on air',
  'Whoever has been to the most weddings this year | Do the aunt who starts to dance',
  'Everybody who has walked into a glass door | Do it again in slow motion',
  'The person to the left of the player | Pay somebody here a filthy compliment, politely',
  'The whole group | Race to touch your nose, and the last one barks at the moon',
] as const;

export const SIPS: readonly Sip[] = LINES.map((line) => {
  const [who = '', dare = ''] = line.split(' | ');
  return { id: who.toLowerCase().replace(/[^a-z0-9]+/g, '-'), who, dare };
});

/** A card nobody has had yet. When all have been up they start over, but never with the one just shown. */
export function drawSip(seen: readonly string[], random: () => number = Math.random, cards: readonly Sip[] = SIPS): { sip: Sip; seen: readonly string[] } {
  const fresh = cards.filter((s) => !seen.includes(s.id));
  const from = fresh.length > 0 ? fresh : cards.filter((s) => s.id !== seen.at(-1));
  const sip = from[Math.min(from.length - 1, Math.floor(random() * from.length))]!;
  return { sip, seen: fresh.length > 0 ? [...seen, sip.id] : [sip.id] };
}
