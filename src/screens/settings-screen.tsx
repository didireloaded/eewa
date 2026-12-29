import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Ask } from '@/components/ask.tsx';
import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Choice } from '@/components/choice.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Toggle } from '@/components/toggle.tsx';
import { TopBar } from '@/components/top-bar.tsx';
import type { Sensitivity } from '@/game/tilt.ts';
import { playSound } from '@/lib/sound.ts';
import { adult, hidden } from '@/state/crowd.ts';
import { seenWords } from '@/state/progress.ts';
import { changeSettings, settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space, TARGET } from '@/theme/tokens.ts';

const STRENGTHS: readonly Sensitivity[] = ['light', 'normal', 'firm'];
const STRENGTH_NAMES: Record<Sensitivity, string> = { light: 'Light', normal: 'Normal', firm: 'Firm' };

export function SettingsScreen() {
  const styles = useStyles();
  const color = useColor();
  const now = useStore(settings);
  const seen = useStore(seenWords).length;
  const grown = useStore(adult) === true;
  const away = useStore(hidden).length;
  const [asking, setAsking] = useState(false);

  return (
    <Page hue="sun">
      <TopBar />
      <Big lines={['Settings']} size={72} level={1} />
      <SaveNotice />

      <View style={styles.card}>
        <Toggle
          label="Sounds"
          note={Platform.OS === 'ios' ? 'Robot, answers, Tok and the whistle. Eewa stays quiet while the phone is on silent.' : 'Robot, answers, Tok and the whistle'}
          on={now.sound}
          onChange={(sound) => {
            changeSettings({ sound });
            playSound('right');
          }}
        />
        <View style={styles.line} />
        <Toggle label="Vibration" note="A buzz for every answer" on={now.vibration} onChange={(vibration) => changeSettings({ vibration })} />
      </View>

      <View style={styles.card}>
        <Toggle label="Play by tapping" note="Two big buttons, no tilting" on={now.tapToPlay} onChange={(tapToPlay) => changeSettings({ tapToPlay })} />
        <View style={styles.line} />
        <Toggle label="Swap the tilt" note="Look up for right, nod to pass" on={now.swapTilt} onChange={(swapTilt) => changeSettings({ swapTilt })} />
        <View style={styles.line} />
        <View style={styles.strength}>
          <Copy size="lead" weight="strong">
            How far to tilt
          </Copy>
          <Choice
            label="How far to tilt"
            options={STRENGTHS}
            value={now.sensitivity}
            onChange={(sensitivity) => changeSettings({ sensitivity })}
            name={(s) => STRENGTH_NAMES[s]}
            gap={space.xs}
            stretch
            render={(s, on) => (
              <View style={[styles.option, on && styles.optionOn]}>
                <Copy weight={on ? 'heavy' : 'strong'} tone={on ? color.paper : color.ink} center>
                  {STRENGTH_NAMES[s]}
                </Copy>
              </View>
            )}
          />
          <Copy tone={color.inkSoft}>Light counts a small nod. Choose Firm if words go by on their own.</Copy>
        </View>
      </View>

      <View style={styles.words}>
        <Copy size="lead">{seen === 0 ? 'No words shown yet. Every deck is full.' : `${seen} ${seen === 1 ? 'word' : 'words'} shown so far. A word only comes back once its whole deck has been shown.`}</Copy>
        <Pill label="Start all words over" tone="paper" icon="again" disabled={seen === 0} onPress={() => setAsking(true)} />
      </View>

      {away > 0 ? (
        <View style={styles.words}>
          <Copy size="lead">
            {away} {away === 1 ? 'word' : 'words'} put away. You did not want to see {away === 1 ? 'it' : 'them'} again.
          </Copy>
          <Pill label="Bring them all back" tone="paper" onPress={() => hidden.set([])} />
        </View>
      ) : null}

      <View style={styles.words}>
        <Copy size="lead">You said you are {grown ? '18 or older' : 'under 18'}. That decides which groups you can pick on the road.</Copy>
        <Pill
          label="Change my age"
          tone="paper"
          onPress={() => {
            adult.set(null);
            // The road asks again.
            router.dismissTo('/');
          }}
        />
      </View>

      <Copy>{Platform.OS === 'web' ? 'Your decks, teams and scores stay in this browser.' : 'Eewa works without internet. Your decks, teams and scores stay on this phone.'}</Copy>

      <Ask
        open={asking}
        title={['Start all', 'words over']}
        text={`The ${seen} ${seen === 1 ? 'word' : 'words'} you have already seen can come up again. Your own decks and scores stay as they are.`}
        yes="Start words over"
        no="Leave them"
        onYes={() => {
          seenWords.set([]);
          setAsking(false);
        }}
        onNo={() => setAsking(false)}
      />
    </Page>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  card: { backgroundColor: color.paper, borderRadius: radius.card, paddingHorizontal: space.xl, paddingVertical: space.sm },
  line: { height: 1, backgroundColor: color.mist },
  strength: { gap: space.md, paddingVertical: space.lg },
  option: { minHeight: TARGET, borderRadius: radius.field, backgroundColor: color.mist, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  optionOn: { backgroundColor: color.ink },
  words: { gap: space.md },
}));
