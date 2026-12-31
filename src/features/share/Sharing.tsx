import { useState } from 'react';
import { FEEDBACK, HOME } from '../../content/about';
import { shareWords, visit } from '../../lib/share';
import { useTheme } from '../../theme';
import { GrownUp } from '../../ui/GrownUp';
import { Button, Popup, Words } from '../../ui/kit';
import { useWords } from '../../words';

type Asked = 'friend' | 'feedback' | { /** What a finished daily says about itself. */ readonly daily: string };
/** What came of it, where the device doesn't show that itself. */
type Told = 'copied' | 'failed';
type State = { readonly asked: Asked | Told | null; ask(what: Asked | Told | null): void };

/** Everything that leaves the game goes through here, after a grown-up. */
export function useSharing(): State {
  const [asked, ask] = useState<State['asked']>(null);
  return { asked, ask };
}

export function ShareAsk({ asked, ask }: State) {
  const { w } = useWords();
  const { words } = useTheme();
  const close = () => ask(null);
  if (!asked) return null;
  if (asked === 'copied' || asked === 'failed') return <Popup title={w.share.go} close={close} foot={<Button label={w.done} onPress={close} />}><Words live>{asked === 'copied' ? w.share.copied : w.failed}</Words></Popup>;
  if (asked === 'feedback') return <GrownUp title={w.share.feedback} about={w.share.feedbackAbout} label={w.share.open} close={close} go={() => { close(); void visit(FEEDBACK).then((went) => { if (!went) ask('failed'); }); }} />;
  const [title, about, text] = asked === 'friend' ? [w.share.friend, w.share.friendAbout, words.share.friend] : [w.share.daily, w.share.dailyAbout, asked.daily];
  return <GrownUp title={title} about={about} label={w.share.go} close={close} go={() => { close(); void shareWords(text, HOME).then((how) => { if (how === 'copied' || how === 'failed') ask(how); }); }} />;
}
