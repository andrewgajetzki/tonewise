import AsyncStorage from '@react-native-async-storage/async-storage';

const PRACTICE_HISTORY_KEY = '@tonewise/interval-ear-trainer/practice-history';
const CONFIG_KEY = '@tonewise/interval-ear-trainer/config';

export type IntervalEarConfig = { enabledSemitones: number[] };

export type IntervalEarPracticeRecord = {
  id: string;
  recordedAt: string;
  module: 'interval-ear-trainer';
  question: 'ascending interval';
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export async function recordIntervalEarPractice(record: IntervalEarPracticeRecord) {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    const history: IntervalEarPracticeRecord[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify([...history, record]));
  } catch {
    // Practice tracking should never interrupt a round.
  }
}

export async function loadIntervalEarConfig() {
  try {
    const stored = await AsyncStorage.getItem(CONFIG_KEY);
    return stored ? (JSON.parse(stored) as IntervalEarConfig) : null;
  } catch {
    return null;
  }
}

export function saveIntervalEarConfig(config: IntervalEarConfig) {
  return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined);
}

export async function loadIntervalEarHistory() {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    return stored ? (JSON.parse(stored) as IntervalEarPracticeRecord[]) : [];
  } catch {
    return [];
  }
}
