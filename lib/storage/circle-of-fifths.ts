import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CircleOfFifthsQuestion } from '@/lib/music/circle-of-fifths';

const PRACTICE_HISTORY_KEY = '@tonewise/circle-of-fifths/practice-history';

export type CircleOfFifthsPracticeRecord = {
  id: string;
  recordedAt: string;
  module: 'circle-of-fifths';
  category: CircleOfFifthsQuestion['category'];
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export async function recordCircleOfFifthsPractice(record: CircleOfFifthsPracticeRecord) {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    const history: CircleOfFifthsPracticeRecord[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify([...history, record]));
  } catch {
    // Practice tracking should never interrupt a round.
  }
}
