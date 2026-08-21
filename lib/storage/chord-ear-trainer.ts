import AsyncStorage from '@react-native-async-storage/async-storage';

const CONFIG_KEY = '@tonewise/chord-ear-trainer/config';
const HISTORY_KEY = '@tonewise/chord-ear-trainer/practice-history';

export type ChordEarConfig = { enabledChordIds: string[] };
export type ChordEarPracticeRecord = { id: string; recordedAt: string; module: 'chord-ear-trainer'; question: 'root-position chord quality'; selectedAnswer: string; correctAnswer: string; isCorrect: boolean };

export async function loadChordEarConfig() { try { const stored = await AsyncStorage.getItem(CONFIG_KEY); return stored ? (JSON.parse(stored) as ChordEarConfig) : null; } catch { return null; } }
export function saveChordEarConfig(config: ChordEarConfig) { return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined); }
export async function recordChordEarPractice(record: ChordEarPracticeRecord) { try { const stored = await AsyncStorage.getItem(HISTORY_KEY); const history: ChordEarPracticeRecord[] = stored ? JSON.parse(stored) : []; await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([...history, record])); } catch { /* Tracking should never interrupt a round. */ } }
