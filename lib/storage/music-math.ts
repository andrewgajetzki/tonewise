import AsyncStorage from '@react-native-async-storage/async-storage';

import type { MusicMathConfig } from '@/lib/music/music-math';

const CONFIG_KEY = '@tonewise/music-math/config';
const PRACTICE_HISTORY_KEY = '@tonewise/music-math/practice-history';

export type MusicMathPracticeRecord = {
  id: string;
  recordedAt: string;
  module: 'music-math';
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  configuration: MusicMathConfig;
};

export async function loadMusicMathConfig() {
  try {
    const stored = await AsyncStorage.getItem(CONFIG_KEY);
    return stored ? (JSON.parse(stored) as MusicMathConfig) : null;
  } catch {
    return null;
  }
}

export function saveMusicMathConfig(config: MusicMathConfig) {
  return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined);
}

export async function recordMusicMathPractice(record: MusicMathPracticeRecord) {
  try {
    const stored = await AsyncStorage.getItem(PRACTICE_HISTORY_KEY);
    const history: MusicMathPracticeRecord[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify([...history, record]));
  } catch {
    // Practice tracking should never interrupt a round.
  }
}
