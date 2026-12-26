import { useEffect, useEffectEvent } from 'react';
import { StyleSheet, View } from 'react-native';

import { Beside, isSmall, type StageSize } from './stage.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { sizeFor } from '@/game/fit.ts';
import { teamUp, turnName } from '@/game/match.ts';
import { isOnForehead } from '@/game/tilt.ts';
import { watchGravity, type MotionAccess } from '@/lib/gravity';
import { useMouse } from '@/lib/pointer.ts';
import type { Plan } from '@/state/live.ts';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { match } from '@/state/teams.ts';
import { space, TARGET } from '@/theme/tokens.ts';

/** How long the phone has to sit still on the forehead before the lights start. */
const HOLD_MS = 700;

type Props = {
  stage: StageSize;
  plan: Plan;
  access: MotionAccess | 'checking';
  /** The lights were put out by hand, so the phone has to come down once before they go on by themselves. */
  halted: boolean;
  onAllow: () => void;
  onTap: () => void;
  onStart: () => void;
  onLeave: () => void;
};

export function Ready({ stage, plan, access, halted, onAllow, onTap, onStart, onLeave }: Props) {
  const { tapToPlay, swapTilt } = useStore(settings);
  const game = useStore(match);
  const team = game && teamUp(game);
  const mouse = useMouse();
  const tilting = access === 'ready' && !tapToPlay;
  const asking = access === 'ask' && !tapToPlay;
  const onForehead = tilting || asking || (access === 'checking' && !tapToPlay);

  const start = useEffectEvent(onStart);
  useEffect(() => {
    if (!tilting) return;
    let since = 0;
    let lowered = !halted;
    return watchGravity((g) => {
      if (!isOnForehead(g)) {
        since = 0;
        lowered = true;
      } else if (lowered && since === 0) since = Date.now();
      else if (lowered && Date.now() - since > HOLD_MS) start();
    });
  }, [tilting, halted]);

  // With teams, the biggest thing on the screen says whose turn it is.
  const title = team ? [team.name, 'is up'] : onForehead ? ['Phone on', 'your forehead'] : ['Hand it to', 'a friend'];
  const moves = swapTilt ? 'Look up when you get it, nod to pass.' : 'Nod when you get it, look up to pass.';
  const text = asking
    ? 'This browser has to ask before it can feel you nod.'
    : onForehead
      ? `${team ? 'Phone on your forehead, screen' : 'Screen'} towards your friends. ${moves} ${halted && tilting ? 'Lower the phone and lift it again, or tap Start now.' : 'It starts when the phone is still.'}`
      : mouse
        ? 'They show the word to everybody but you. Down arrow when you get it, up arrow to pass, P to pause.'
        : `${access === 'denied' ? 'Motion is switched off in this browser. ' : ''}${team ? 'Hand the phone to a friend. ' : ''}They show the word to everybody but you, and tap Eewa when you get it or Aaye to pass.`;

  const first = plan.decks[0];
  const what = plan.decks.length === 1 ? first?.name : `${plan.decks.length} decks mixed`;
  const label = team ? `${turnName(game)}: ${what}` : plan.surprise ? `Surprise stop: ${what}` : what;

  const { width, height, wide, insets } = stage;
  const side = Math.max(insets.left, insets.right, space.xl);
  const tall = wide ? Math.min(height * 0.8, 420) : Math.min(height * 0.36, 320);
  const picture = team?.id ?? 'tok-phone';
  // The animals are wider than Tok, so they give up some height for the words beside them.
  const natural = stickerSize(picture, { height: team ? tall * 0.92 : tall });
  const art = stickerSize(picture, { height: natural.height * Math.min(1, (wide ? width * 0.26 : width * 0.7) / natural.width) });
  const column = wide ? width - side * 2 - art.width * 1.5 : width - side * 2;
  const small = isSmall(stage);
  const size = sizeFor(title, column, wide ? Math.min(104, height * (small ? 0.16 : 0.19)) : 84);

  return (
    <View style={[styles.stage, { paddingHorizontal: side, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }, wide ? styles.wide : styles.tall]}>
      <View style={[styles.art, { width: art.width * (wide ? 1.35 : 1), height: art.height }]}>
        <Rings size={art.height * 1.25} />
        <Sticker name={picture} alive height={art.height} />
      </View>
      <Beside stage={stage}>
        <Copy size="lead" weight="heavy" numberOfLines={1} center={!wide}>
          {label}
        </Copy>
        <Big lines={title} size={size} level={1} align={wide ? 'left' : 'center'} />
        <Copy size={small ? 'body' : 'lead'} center={!wide} style={styles.how}>
          {text}
        </Copy>
        <View style={[styles.actions, !wide && styles.stack]}>
          {asking ? (
            <>
              <Pill label="Allow motion" onPress={onAllow} />
              <TextButton label="Tap instead" onPress={onTap} />
            </>
          ) : (
            <Pill label={tilting ? 'Start now' : 'Start'} icon="play" disabled={access === 'checking'} onPress={onStart} />
          )}
        </View>
      </Beside>
      <View style={[styles.corner, { left: side, top: insets.top + space.md }]}>
        <RoundButton icon="close" label="Leave this round" onPress={onLeave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wide: { flexDirection: 'row', gap: space.xxl, paddingLeft: TARGET },
  tall: { gap: space.huge },
  art: { alignItems: 'center', justifyContent: 'center' },
  how: { maxWidth: 440 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stack: { flexDirection: 'column' },
  corner: { position: 'absolute' },
});
