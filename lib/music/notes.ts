export type NoteSpelling = 'sharp' | 'flat';

export const SHARP_NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const FLAT_NOTES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

export function noteAt(semitone: number, spelling: NoteSpelling = 'sharp') {
  const normalized = ((semitone % 12) + 12) % 12;
  return (spelling === 'flat' ? FLAT_NOTES : SHARP_NOTES)[normalized];
}

export function noteIndex(note: string) {
  const sharpIndex = SHARP_NOTES.indexOf(note as (typeof SHARP_NOTES)[number]);
  return sharpIndex === -1 ? FLAT_NOTES.indexOf(note as (typeof FLAT_NOTES)[number]) : sharpIndex;
}

export function spellingFor(note: string): NoteSpelling {
  return note.includes('♭') ? 'flat' : 'sharp';
}
