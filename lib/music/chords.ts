export type ChordType = { id: string; name: string; semitones: number[] };

export const CHORD_TYPES: ChordType[] = [
  { id: 'major', name: 'Major', semitones: [0, 4, 7] },
  { id: 'minor', name: 'Minor', semitones: [0, 3, 7] },
  { id: 'diminished', name: 'Diminished', semitones: [0, 3, 6] },
  { id: 'augmented', name: 'Augmented', semitones: [0, 4, 8] },
  { id: 'dominant-7th', name: 'Dominant 7th', semitones: [0, 4, 7, 10] },
  { id: 'major-7th', name: 'Major 7th', semitones: [0, 4, 7, 11] },
  { id: 'minor-7th', name: 'Minor 7th', semitones: [0, 3, 7, 10] },
];
