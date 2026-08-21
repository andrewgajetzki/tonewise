import { intervalForSemitones } from './intervals';
import { FLAT_NOTES, noteAt, noteIndex, SHARP_NOTES, spellingFor } from './notes';

export type MathOperation = 'add' | 'subtract' | 'any';
export type MathUnit = 'semitones' | 'interval' | 'any';
export type MathQuantity = number | 'any';

export type MusicMathConfig = {
  startNote: string;
  operation: MathOperation;
  unit: MathUnit;
  quantity: MathQuantity;
};

export type MusicMathQuestion = {
  prompt: string;
  answers: string[];
  correctAnswer: string;
};

export function createMusicMathQuestion(config: MusicMathConfig): MusicMathQuestion {
  const startNote = config.startNote === 'random' ? randomItem([...SHARP_NOTES, ...FLAT_NOTES]) : config.startNote;
  const operation = config.operation === 'any' ? randomItem(['add', 'subtract'] as const) : config.operation;
  const unit = config.unit === 'any' ? randomItem(['semitones', 'interval'] as const) : config.unit;
  const quantity = config.quantity === 'any' ? randomInteger(1, 12) : config.quantity;
  const direction = operation === 'add' ? 1 : -1;
  const start = noteIndex(startNote);
  const spelling = spellingFor(startNote);
  const correctIndex = (start + direction * quantity + 12) % 12;
  const correctAnswer = noteAt(correctIndex, spelling);
  const offsets = [1, 3, 5, 7, 8, 10, 11].filter((offset) => offset !== quantity);
  const distractors = shuffle(offsets)
    .slice(0, 3)
    .map((offset) => noteAt((start + direction * offset + 12) % 12, spelling))
    .filter((note) => note !== correctAnswer);
  const answers = shuffle([correctAnswer, ...distractors]);
  const interval = intervalForSemitones(quantity);
  const quantityLabel = unit === 'interval' ? interval?.name ?? `${quantity} semitones` : `${quantity} semitone${quantity === 1 ? '' : 's'}`;

  return {
    prompt: `${startNote} ${operation === 'add' ? '+' : '−'} ${quantityLabel} = ?`,
    answers,
    correctAnswer,
  };
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInteger(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
