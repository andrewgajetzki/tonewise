export const INTERVALS = [
  { name: 'minor 2nd', semitones: 1 },
  { name: 'major 2nd', semitones: 2 },
  { name: 'minor 3rd', semitones: 3 },
  { name: 'major 3rd', semitones: 4 },
  { name: 'perfect 4th', semitones: 5 },
  { name: 'tritone', semitones: 6 },
  { name: 'perfect 5th', semitones: 7 },
  { name: 'minor 6th', semitones: 8 },
  { name: 'major 6th', semitones: 9 },
  { name: 'minor 7th', semitones: 10 },
  { name: 'major 7th', semitones: 11 },
  { name: 'octave', semitones: 12 },
] as const;

export function intervalForSemitones(semitones: number) {
  return INTERVALS.find((interval) => interval.semitones === semitones);
}
