import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Clef } from '@/lib/music/note-reading';

const CONFIG_KEY = '@tonewise/note-reading/config';
const HISTORY_KEY = '@tonewise/note-reading/practice-history';

export type NoteReadingConfig = { enabledClefs: Clef[] };
export type NoteReadingPracticeRecord = { id: string; recordedAt: string; module: 'note-reading'; question: string; selectedAnswer: string; correctAnswer: string; isCorrect: boolean };

export async function loadNoteReadingConfig() { try { const stored = await AsyncStorage.getItem(CONFIG_KEY); return stored ? (JSON.parse(stored) as NoteReadingConfig) : null; } catch { return null; } }
export function saveNoteReadingConfig(config: NoteReadingConfig) { return AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config)).catch(() => undefined); }
export async function recordNoteReadingPractice(record: NoteReadingPracticeRecord) { try { const stored = await AsyncStorage.getItem(HISTORY_KEY); const history: NoteReadingPracticeRecord[] = stored ? JSON.parse(stored) : []; await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([...history, record])); } catch { /* Tracking should never interrupt a round. */ } }
