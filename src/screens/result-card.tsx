import { useRef, useState, type ComponentRef, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Sheet } from '@/components/sheet.tsx';
import { Status } from '@/components/status.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord } from '@/game/fit.ts';
import { deciderScore, leaders, ranked, total, type Match } from '@/game/match.ts';
import { useColumn } from '@/lib/room.ts';
import { sharePicture } from '@/lib/share-picture';
import { themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

/** A picture of the result to send to the group chat: who won, the scores, and where it was played. */
export function ShareResult({ game }: { game: Match }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');
  const card = useRef<ComponentRef<typeof View>>(null);
  // As wide as the sheet leaves it.
  const width = Math.min(320, useColumn() - space.xl * 2);

  const share = async () => {
    setState('busy');
    try {
      setState((await sharePicture(card)) ? 'ready' : 'failed');
    } catch {
      setState('failed');
    }
  };

  return (
    <>
      <Pill label="Share the result" tone="paper" icon="share" onPress={() => setOpen(true)} />
      <Sheet
        open={open}
        title="For the group chat"
        onClose={() => {
          setOpen(false);
          setState('ready');
        }}
      >
        <View style={styles.sheet}>
          {/* Rounded only on screen. In a chat the picture has square corners of its own. */}
          <View style={styles.round}>
            <Card game={game} width={width} card={card} />
          </View>
          {state === 'failed' ? (
            <Status weight="heavy" center>
              The picture could not be shared. A screenshot works too.
            </Status>
          ) : null}
          <Pill label={state === 'busy' ? 'Making the picture' : 'Share this picture'} disabled={state === 'busy'} onPress={() => void share()} />
        </View>
      </Sheet>
    </>
  );
}

function Card({ game, width, card }: { game: Match; width: number; card: RefObject<ComponentRef<typeof View> | null> }) {
  const styles = useStyles();
  const best = leaders(game);
  const single = best.length === 1 ? best[0] : undefined;
  const inside = width - space.xl * 2;
  const { lines, size } = single ? fitWord(single.name, inside, 60, 60, 1) : { lines: ['It is a'], size: 52 };
  const teams = ranked(game);
  return (
    <View ref={card} collapsable={false} style={[styles.card, { width }]}>
      <View style={styles.animals}>
        {best.map((team) => (
          <Sticker key={team.id} name={team.id} area={single ? 132 : best.length > 3 ? 56 : 84} />
        ))}
      </View>
      <Big lines={[...lines, single ? 'wins' : 'draw']} size={size} align="center" />
      <View style={styles.scores}>
        {teams.map((team) => {
          const extra = deciderScore(game, team.id);
          return (
            <View key={team.id} style={styles.row}>
              <Copy weight="heavy" numberOfLines={1} style={styles.name}>
                {team.name}
              </Copy>
              <Copy weight="heavy">{extra === undefined ? total(team) : `${total(team)} + ${extra}`}</Copy>
            </View>
          );
        })}
      </View>
      <View style={styles.foot}>
        <Big lines={['EEWA']} size={26} />
        <Copy weight="strong">Played on the B1</Copy>
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  sheet: { alignItems: 'center', gap: space.lg },
  round: { borderRadius: radius.card, overflow: 'hidden' },
  card: { padding: space.xl, gap: space.lg, backgroundColor: color.sun },
  animals: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: space.sm, minHeight: 140 },
  scores: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.field, backgroundColor: color.paper },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md, paddingVertical: 6 },
  name: { flex: 1 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
}));
