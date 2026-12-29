import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Field } from '@/components/field.tsx';
import { Status } from '@/components/status.tsx';
import { sizeFor } from '@/game/fit.ts';
import { adult } from '@/state/crowd.ts';
import { useColor } from '@/theme/look.ts';
import { font, space } from '@/theme/tokens.ts';

const TITLE = ['How old', 'are you?'];
const OLDEST = 120;

/** Asks for an age without saying what it changes, so nobody is tempted to make one up. Only "18 or older" or "under 18" is kept. */
export function Age({ column, big, onNext }: { column: number; big: number; onNext: () => void }) {
  const color = useColor();
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState(false);
  const next = () => {
    const years = Number(text);
    if (years < 1 || years > OLDEST) return setWrong(true);
    adult.set(years >= 18);
    onNext();
  };
  return (
    <>
      <View style={styles.text}>
        <Big lines={TITLE} size={sizeFor(TITLE, column, big)} align="center" level={1} />
        <Copy size="lead" center>
          Your age stays on this phone.
        </Copy>
      </View>
      <View style={styles.ask}>
        <Field
          aria-label="Your age"
          placeholder="Age"
          placeholderTextColor={color.inkSoft}
          value={text}
          onChangeText={(typed) => {
            setText(typed.replace(/\D/g, '').slice(0, 3));
            setWrong(false);
          }}
          onSubmitEditing={next}
          inputMode="numeric"
          keyboardType="number-pad"
          maxLength={3}
          style={styles.field}
        />
        {wrong ? (
          <Status weight="heavy" center>
            Type your age as a number, such as 24.
          </Status>
        ) : null}
        <Pill label="Next" onPress={next} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  text: { gap: space.lg },
  ask: { gap: space.lg },
  field: { alignSelf: 'center', width: 168, height: 96, textAlign: 'center', fontFamily: font.heavy, fontSize: 48 },
});
