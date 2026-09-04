import { CHORD_TYPES } from './chords.ts';
import { SHARP_NOTES, noteAt, noteIndex } from './notes.ts';

const ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

const CHORD_LABELS: Record<string, string> = {
  major: 'major',
  minor: 'minor',
  diminished: 'diminished',
  augmented: 'augmented',
  'dominant-7th': '7',
  'major-7th': 'major 7',
  'minor-7th': 'minor 7',
};

export type ChordBuilderQuestion = {
  chordName: string;
  correctNotes: string[];
  availableNotes: readonly string[];
};

export function createChordBuilderQuestion(random: () => number = Math.random): ChordBuilderQuestion {
  const root = ROOTS[randomIndex(ROOTS.length, random)];
  const chord = CHORD_TYPES[randomIndex(CHORD_TYPES.length, random)];
  const rootIndex = noteIndex(root);
  return {
    chordName: `${root} ${CHORD_LABELS[chord.id]}`,
    correctNotes: chord.semitones.map((semitones) => noteAt(rootIndex + semitones)),
    availableNotes: SHARP_NOTES,
  };
}

export function hasBuiltChord(question: ChordBuilderQuestion, selectedNotes: readonly string[]) {
  return selectedNotes.length === question.correctNotes.length
    && selectedNotes.every((note) => question.correctNotes.includes(note));
}

function randomIndex(length: number, random: () => number) {
  return Math.floor(random() * length);
}
