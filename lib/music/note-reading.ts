export type Clef = 'treble' | 'bass';

type StaffNote = { name: string; position: number };

const TREBLE_NOTES: StaffNote[] = [
  { name: 'C', position: -2 }, { name: 'D', position: -1 }, { name: 'E', position: 0 }, { name: 'F', position: 1 }, { name: 'G', position: 2 }, { name: 'A', position: 3 }, { name: 'B', position: 4 }, { name: 'C', position: 5 }, { name: 'D', position: 6 }, { name: 'E', position: 7 }, { name: 'F', position: 8 }, { name: 'G', position: 9 }, { name: 'A', position: 10 },
];

const BASS_NOTES: StaffNote[] = [
  { name: 'E', position: -2 }, { name: 'F', position: -1 }, { name: 'G', position: 0 }, { name: 'A', position: 1 }, { name: 'B', position: 2 }, { name: 'C', position: 3 }, { name: 'D', position: 4 }, { name: 'E', position: 5 }, { name: 'F', position: 6 }, { name: 'G', position: 7 }, { name: 'A', position: 8 }, { name: 'B', position: 9 }, { name: 'C', position: 10 },
];

export type NoteReadingQuestion = { clef: Clef; note: StaffNote; answers: string[]; correctAnswer: string };

export function createNoteReadingQuestion(enabledClefs: Clef[] = ['treble', 'bass']): NoteReadingQuestion {
  const clef = randomItem(enabledClefs.length ? enabledClefs : (['treble', 'bass'] as Clef[]));
  const note = randomItem(clef === 'treble' ? TREBLE_NOTES : BASS_NOTES);
  const answers = shuffle([note.name, ...shuffle(['A', 'B', 'C', 'D', 'E', 'F', 'G'].filter((name) => name !== note.name)).slice(0, 3)]);
  return { clef, note, answers, correctAnswer: note.name };
}

function randomItem<T>(items: readonly T[]): T { return items[Math.floor(Math.random() * items.length)]; }
function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }
