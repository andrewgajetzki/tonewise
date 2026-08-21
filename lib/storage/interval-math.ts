import AsyncStorage from '@react-native-async-storage/async-storage';

const PRACTICE_HISTORY_KEY = '@tonewise/interval-math/practice-history';

export type IntervalMathPracticeRecord = {
  id: string;
  recordedAt: string;
  module: 'interval-math';
  direction: 'interval-to-semitones' | 'semitones-to-interval';
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export async function recordIntervalMathPractice(record: IntervalMathPracticeRecord) {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    const history: IntervalMathPracticeRecord[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify([...history, record]));
  } catch {
    // Practice tracking should never interrupt a round.
  }
}
