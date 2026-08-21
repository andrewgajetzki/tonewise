import { CHORD_TYPES } from './chords';

export type ChordEarQuestion = { rootMidi: number; chordId: string; answers: string[]; correctAnswer: string };

export function createChordEarQuestion(enabledChordIds = CHORD_TYPES.map((chord) => chord.id)): ChordEarQuestion {
  const available = CHORD_TYPES.filter((chord) => enabledChordIds.includes(chord.id));
  const chord = randomItem(available.length ? available : CHORD_TYPES);
  const distractors = shuffle(CHORD_TYPES.filter((item) => item.id !== chord.id)).slice(0, 3);
  return { rootMidi: 53 + Math.floor(Math.random() * 8), chordId: chord.id, answers: shuffle([chord.name, ...distractors.map((item) => item.name)]), correctAnswer: chord.name };
}

export function chordForId(id: string) { return CHORD_TYPES.find((chord) => chord.id === id); }

function randomItem<T>(items: readonly T[]): T { return items[Math.floor(Math.random() * items.length)]; }
function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }
