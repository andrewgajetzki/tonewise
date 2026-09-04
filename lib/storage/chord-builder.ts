import AsyncStorage from '@react-native-async-storage/async-storage';

const PRACTICE_HISTORY_KEY = '@tonewise/chord-builder/practice-history';

export type ChordBuilderPracticeRecord = {
  id: string;
  recordedAt: string;
  module: 'chord-builder';
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export async function recordChordBuilderPractice(record: ChordBuilderPracticeRecord) {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    const history: ChordBuilderPracticeRecord[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify([...history, record]));
  } catch {
    // Practice tracking should never interrupt a round.
  }
}
