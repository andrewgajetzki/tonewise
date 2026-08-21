export type Mode = {
  id: string;
  name: string;
  scaleId: ScaleId;
  semitones: number[];
};

export type ScaleId = 'major' | 'harmonic-minor' | 'melodic-minor';

export const SCALE_FAMILIES: { id: ScaleId; name: string }[] = [
  { id: 'major', name: 'Major' },
  { id: 'harmonic-minor', name: 'Harmonic minor' },
  { id: 'melodic-minor', name: 'Melodic minor' },
];

export const MODES: Mode[] = [
  { id: 'ionian', name: 'Ionian', scaleId: 'major', semitones: [0, 2, 4, 5, 7, 9, 11, 12] },
  { id: 'dorian', name: 'Dorian', scaleId: 'major', semitones: [0, 2, 3, 5, 7, 9, 10, 12] },
  { id: 'phrygian', name: 'Phrygian', scaleId: 'major', semitones: [0, 1, 3, 5, 7, 8, 10, 12] },
  { id: 'lydian', name: 'Lydian', scaleId: 'major', semitones: [0, 2, 4, 6, 7, 9, 11, 12] },
  { id: 'mixolydian', name: 'Mixolydian', scaleId: 'major', semitones: [0, 2, 4, 5, 7, 9, 10, 12] },
  { id: 'aeolian', name: 'Aeolian', scaleId: 'major', semitones: [0, 2, 3, 5, 7, 8, 10, 12] },
  { id: 'locrian', name: 'Locrian', scaleId: 'major', semitones: [0, 1, 3, 5, 6, 8, 10, 12] },
  { id: 'harmonic-minor', name: 'Harmonic minor', scaleId: 'harmonic-minor', semitones: [0, 2, 3, 5, 7, 8, 11, 12] },
  { id: 'locrian-natural-6', name: 'Locrian ♮6', scaleId: 'harmonic-minor', semitones: [0, 1, 3, 5, 6, 9, 10, 12] },
  { id: 'ionian-sharp-5', name: 'Ionian ♯5', scaleId: 'harmonic-minor', semitones: [0, 2, 4, 5, 8, 9, 11, 12] },
  { id: 'dorian-sharp-4', name: 'Dorian ♯4', scaleId: 'harmonic-minor', semitones: [0, 2, 3, 6, 7, 9, 10, 12] },
  { id: 'phrygian-dominant', name: 'Phrygian dominant', scaleId: 'harmonic-minor', semitones: [0, 1, 4, 5, 7, 8, 10, 12] },
  { id: 'lydian-sharp-2', name: 'Lydian ♯2', scaleId: 'harmonic-minor', semitones: [0, 3, 4, 6, 7, 9, 11, 12] },
  { id: 'ultralocrian', name: 'Ultralocrian', scaleId: 'harmonic-minor', semitones: [0, 1, 3, 4, 6, 8, 9, 12] },
  { id: 'melodic-minor', name: 'Melodic minor', scaleId: 'melodic-minor', semitones: [0, 2, 3, 5, 7, 9, 11, 12] },
  { id: 'dorian-flat-2', name: 'Dorian ♭2', scaleId: 'melodic-minor', semitones: [0, 1, 3, 5, 7, 9, 10, 12] },
  { id: 'lydian-augmented', name: 'Lydian augmented', scaleId: 'melodic-minor', semitones: [0, 2, 4, 6, 8, 9, 11, 12] },
  { id: 'lydian-dominant', name: 'Lydian dominant', scaleId: 'melodic-minor', semitones: [0, 2, 4, 6, 7, 9, 10, 12] },
  { id: 'mixolydian-flat-6', name: 'Mixolydian ♭6', scaleId: 'melodic-minor', semitones: [0, 2, 4, 5, 7, 8, 10, 12] },
  { id: 'locrian-sharp-2', name: 'Locrian ♯2', scaleId: 'melodic-minor', semitones: [0, 2, 3, 5, 6, 8, 10, 12] },
  { id: 'altered', name: 'Altered', scaleId: 'melodic-minor', semitones: [0, 1, 3, 4, 6, 8, 10, 12] },
];
