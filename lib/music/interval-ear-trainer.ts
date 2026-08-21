import { INTERVALS } from './intervals';

export type IntervalEarQuestion = {
  rootMidi: number;
  targetMidi: number;
  answers: string[];
  correctAnswer: string;
};

export function createIntervalEarQuestion(enabledSemitones: number[] = INTERVALS.map((interval) => interval.semitones)): IntervalEarQuestion {
  const availableIntervals = INTERVALS.filter((interval) => enabledSemitones.includes(interval.semitones));
  const interval = randomItem(availableIntervals.length > 0 ? availableIntervals : INTERVALS);
  const rootMidi = 60 + Math.floor(Math.random() * 8);
  const distractors = shuffle(INTERVALS.filter((item) => item.semitones !== interval.semitones)).slice(0, 3);
  return {
    rootMidi,
    targetMidi: rootMidi + interval.semitones,
    answers: shuffle([interval.name, ...distractors.map((item) => item.name)]),
    correctAnswer: interval.name,
  };
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}
