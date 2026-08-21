import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ScaleId } from '@/lib/music/modes';

const CONFIG_KEY = '@tonewise/mode-ear-trainer/config';
const HISTORY_KEY = '@tonewise/mode-ear-trainer/practice-history';

export type ModeEarConfig = { enabledScaleIds: ScaleId[]; enabledModeIds: string[] };
export type ModeEarPracticeRecord = { id: string; recordedAt: string; module: 'mode-ear-trainer'; question: 'ascending scale mode'; selectedAnswer: string; correctAnswer: string; isCorrect: boolean };

export async function loadModeEarConfig() { try { const stored = await AsyncStorage.getItem(CONFIG_KEY); return stored ? (JSON.parse(stored) as ModeEarConfig) : null; } catch { return null; } }
export function saveModeEarConfig(config: ModeEarConfig) { return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined); }
export async function loadModeEarHistory() { try { const stored = await AsyncStorage.getItem(HISTORY_KEY); return stored ? (JSON.parse(stored) as ModeEarPracticeRecord[]) : []; } catch { return []; } }
export async function recordModeEarPractice(record: ModeEarPracticeRecord) { try { const history = await loadModeEarHistory(); await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([...history, record])); } catch { /* Tracking should never interrupt a round. */ } }
