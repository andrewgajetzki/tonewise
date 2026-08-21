import { INTERVALS } from './intervals';

export type IntervalMathQuestion = {
  direction: 'interval-to-semitones' | 'semitones-to-interval';
  prompt: string;
  answers: string[];
  correctAnswer: string;
};

export function createIntervalMathQuestion(): IntervalMathQuestion {
  const interval = randomItem(INTERVALS);
  const direction = Math.random() < 0.5 ? 'interval-to-semitones' : 'semitones-to-interval';
  const distractors = shuffle(INTERVALS.filter((item) => item.semitones !== interval.semitones)).slice(0, 3);

  if (direction === 'interval-to-semitones') {
    const correctAnswer = semitoneLabel(interval.semitones);
    return {
      direction,
      prompt: `A ${interval.name} spans how many semitones?`,
      answers: shuffle([correctAnswer, ...distractors.map((item) => semitoneLabel(item.semitones))]),
      correctAnswer,
    };
  }

  return {
    direction,
    prompt: `What interval spans ${semitoneLabel(interval.semitones)}?`,
    answers: shuffle([interval.name, ...distractors.map((item) => item.name)]),
    correctAnswer: interval.name,
  };
}

function semitoneLabel(semitones: number) {
  return `${semitones} semitone${semitones === 1 ? '' : 's'}`;
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}
