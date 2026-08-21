import AsyncStorage from '@react-native-async-storage/async-storage';

const CONFIG_KEY = '@tonewise/chord-progression-ear/config';
const HISTORY_KEY = '@tonewise/chord-progression-ear/practice-history';

export type ChordProgressionConfig = { enabledProgressionIds: string[] };
export type ChordProgressionPracticeRecord = { id: string; recordedAt: string; module: 'chord-progression-ear'; question: 'major-key chord progression'; selectedAnswer: string; correctAnswer: string; isCorrect: boolean };

export async function loadChordProgressionConfig() { try { const stored = await AsyncStorage.getItem(CONFIG_KEY); return stored ? (JSON.parse(stored) as ChordProgressionConfig) : null; } catch { return null; } }
export function saveChordProgressionConfig(config: ChordProgressionConfig) { return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined); }
export async function recordChordProgressionPractice(record: ChordProgressionPracticeRecord) { try { const stored = await AsyncStorage.getItem(HISTORY_KEY); const history: ChordProgressionPracticeRecord[] = stored ? JSON.parse(stored) : []; await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([...history, record])); } catch { /* Tracking should never interrupt a round. */ } }
