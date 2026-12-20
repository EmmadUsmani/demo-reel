import regular from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2?url';
import medium from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2?url';
import bold from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2?url';
import { entries, type Edit } from '@engine/edit';
import { SCRIPT, written } from './script';
import lengths from './vo-lengths.json';

const E = entries(import.meta.glob('./scenes/*.ts'));
const overlap = 0.48;
const scene = (id: string) => E(id, id, { overlap });
const chapter = (id: string, title: string, subtitle: string) =>
  E(id, 'chapter', { overlap, params: { title, subtitle } });
const voice = (id: 'title' | 'end') => ({
  name: 'Homebox', line: SCRIPT[id], caption: written(SCRIPT[id]!), dur: lengths[id] + 1.7,
});
const plate = (shot: string, key: string, pad: number) => ({ footage: 'homebox', shot, key, pad });

export default {
  title: 'Homebox • A machine of its own',
  poster: { scene: 'title', at: 3 },
  theme: {
    colors: {
      accent700: '#087769', accent600: '#0a8676', accent100: '#d2f3ea',
      wash1: '#D5EEE7', wash2: '#E3E4FC', wash3: '#F7EADC', tape: 'rgba(109,205,185,0.5)',
    },
    fontFiles: [['JetBrains Mono', regular, 400], ['JetBrains Mono', medium, 500], ['JetBrains Mono', bold, 700]],
  },
  timeline: () => [
    E('title', 'title-card', { params: {
      ...voice('title'), subtitle: 'An isolated VM for your coding agent',
      kicker: 'Development VMs on your hardware', cards: [plate('cli-create-start', 'command', 20), plate('desktop-list', 'vm', 37), plate('desktop-create-form', 'create', 60)],
    } }),
    scene('premise'), scene('session'), scene('desktop'), scene('workspace'),
    chapter('guests', 'Choosing a guest', 'What carries over when you start again?'),
    scene('images'), scene('profiles'), scene('nested'),
    chapter('architecture', 'Inside Homebox', 'From a command to a running machine'),
    scene('core'), scene('hosts'),
    chapter('isolation', 'The isolation boundary', 'What can a guest reach?'),
    scene('files'), scene('egress'),
    chapter('access', 'Getting in', 'Connecting to the right machine'),
    scene('ssh'), scene('viewer'), scene('display'),
    chapter('credentials', 'Delegating access', 'How a Git push gets its credentials'),
    scene('github'), scene('limits'),
    E('end', 'end-card', { overlap, params: {
      ...voice('end'), subtitle: 'github.com/EmmadUsmani/homebox',
      chips: ['Your hardware', 'Isolated guests', 'Pinned SSH'], card: plate('desktop-status', 'servers', 35),
    } }),
  ],
} satisfies Edit;
