export type ChordProgression = { id: string; name: string; degrees: number[] };

export const CHORD_PROGRESSIONS: ChordProgression[] = [
  { id: 'one-five-six-four', name: 'I–V–vi–IV', degrees: [1, 5, 6, 4] },
  { id: 'one-six-four-five', name: 'I–vi–IV–V', degrees: [1, 6, 4, 5] },
  { id: 'one-four-five-one', name: 'I–IV–V–I', degrees: [1, 4, 5, 1] },
  { id: 'six-four-one-five', name: 'vi–IV–I–V', degrees: [6, 4, 1, 5] },
];

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

export type ProgressionEarQuestion = { rootMidi: number; progressionId: string; answers: string[]; correctAnswer: string };

export function createProgressionEarQuestion(enabledProgressionIds = CHORD_PROGRESSIONS.map((progression) => progression.id)): ProgressionEarQuestion {
  const available = CHORD_PROGRESSIONS.filter((progression) => enabledProgressionIds.includes(progression.id));
  const progression = randomItem(available.length ? available : CHORD_PROGRESSIONS);
  const distractors = shuffle(CHORD_PROGRESSIONS.filter((item) => item.id !== progression.id)).slice(0, 3);
  return { rootMidi: 48 + Math.floor(Math.random() * 7), progressionId: progression.id, answers: shuffle([progression.name, ...distractors.map((item) => item.name)]), correctAnswer: progression.name };
}

export function chordNotesForDegree(rootMidi: number, degree: number) {
  const index = degree - 1;
  const root = rootMidi + MAJOR_SCALE[index];
  const quality = degree === 2 || degree === 3 || degree === 6 ? [0, 3, 7] : [0, 4, 7];
  return quality.map((semitones) => root + semitones);
}

export function progressionForId(id: string) { return CHORD_PROGRESSIONS.find((progression) => progression.id === id); }

function randomItem<T>(items: readonly T[]): T { return items[Math.floor(Math.random() * items.length)]; }
function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }
