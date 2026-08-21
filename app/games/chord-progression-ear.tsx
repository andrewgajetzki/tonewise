import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { getToneUri } from '@/lib/audio/tone';
import { chordNotesForDegree, createProgressionEarQuestion, progressionForId, type ProgressionEarQuestion } from '@/lib/music/chord-progressions';
import { CHORD_PROGRESSIONS } from '@/lib/music/chord-progressions';
import { loadChordProgressionConfig, recordChordProgressionPractice, saveChordProgressionConfig, type ChordProgressionConfig } from '@/lib/storage/chord-progression-ear';

const DEFAULT_CONFIG: ChordProgressionConfig = { enabledProgressionIds: CHORD_PROGRESSIONS.map((progression) => progression.id) };

export default function ChordProgressionEarScreen() {
  const firstVoice = useAudioPlayer(); const secondVoice = useAudioPlayer(); const thirdVoice = useAudioPlayer();
  const players = useMemo(() => [firstVoice, secondVoice, thirdVoice], [firstVoice, secondVoice, thirdVoice]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<ProgressionEarQuestion>(() => createProgressionEarQuestion(DEFAULT_CONFIG.enabledProgressionIds));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);

  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true }); }, []);
  useEffect(() => { void loadChordProgressionConfig().then((saved) => { if (saved?.enabledProgressionIds.length) { setConfig(saved); setQuestion(createProgressionEarQuestion(saved.enabledProgressionIds)); } setHasLoadedConfig(true); }); }, []);
  useEffect(() => { if (hasLoadedConfig) void saveChordProgressionConfig(config); }, [config, hasLoadedConfig]);

  const playProgression = useCallback(async (round: ProgressionEarQuestion) => {
    const progression = progressionForId(round.progressionId);
    if (!progression) return;
    setIsPlaying(true);
    try {
      for (const degree of progression.degrees) {
        const uris = await Promise.all(chordNotesForDegree(round.rootMidi, degree).map(getToneUri));
        players.forEach((player) => player.pause());
        uris.forEach((uri, index) => { players[index].replace({ uri }); players[index].play(); });
        await delay(760);
      }
    } finally { setIsPlaying(false); }
  }, [players]);

  useEffect(() => { const timer = setTimeout(() => void playProgression(question), 300); return () => clearTimeout(timer); }, [playProgression, question]);
  useEffect(() => { if (!selectedAnswer) return; const timer = setTimeout(() => { setQuestion(createProgressionEarQuestion(config.enabledProgressionIds)); setSelectedAnswer(null); }, 1250); return () => clearTimeout(timer); }, [config.enabledProgressionIds, selectedAnswer]);

  function answer(choice: string) { if (selectedAnswer || isPlaying) return; const isCorrect = choice === question.correctAnswer; setSelectedAnswer(choice); if (isCorrect) setScore((current) => current + 1); void recordChordProgressionPractice({ id: `progression-ear-${Date.now()}`, recordedAt: new Date().toISOString(), module: 'chord-progression-ear', question: 'major-key chord progression', selectedAnswer: choice, correctAnswer: question.correctAnswer, isCorrect }); }
  function applyConfig(nextConfig: ChordProgressionConfig) { setConfig(nextConfig); setQuestion(createProgressionEarQuestion(nextConfig.enabledProgressionIds)); setSelectedAnswer(null); setSettingsOpen(false); }

  return <SafeAreaView style={styles.safeArea}><Stack.Screen options={{ title: 'Progression Ear', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} /><View style={styles.container}><View style={styles.topRow}><Text style={styles.roundLabel}>PROGRESSION EAR</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View><View style={styles.questionArea}><Pressable onPress={() => void playProgression(question)} disabled={isPlaying} style={({ pressed }) => [styles.playButton, pressed && !isPlaying && styles.playPressed, isPlaying && styles.playDisabled]}><Ionicons name={isPlaying ? 'volume-high' : 'play'} size={35} color="#17142F" /><Text style={styles.playButtonText}>{isPlaying ? 'LISTENING…' : 'PLAY PROGRESSION'}</Text></Pressable><Text style={styles.prompt}>Which progression did you hear?</Text><Text style={styles.instruction}>Four root-position chords play in a major key. Tap to replay.</Text></View><View style={styles.answers}>{question.answers.map((choice, index) => { const isSelected = selectedAnswer === choice; const isCorrect = choice === question.correctAnswer; const showCorrect = selectedAnswer !== null && isCorrect; const showWrong = isSelected && !isCorrect; return <Pressable key={choice} disabled={isPlaying} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && !isPlaying && styles.answerPressed, isPlaying && styles.answerDisabled, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}><View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View><Text style={styles.answerText}>{choice}</Text>{showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FFB7B7" />}</Pressable>; })}</View><Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — it was ${question.correctAnswer}.` : ' '}</Text></View><ProgressionSettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} /></SafeAreaView>;
}

function ProgressionSettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: ChordProgressionConfig; onClose: () => void; onApply: (config: ChordProgressionConfig) => void }) {
  const [selected, setSelected] = useState(config.enabledProgressionIds);
  useEffect(() => { if (visible) setSelected(config.enabledProgressionIds); }, [config.enabledProgressionIds, visible]);
  function toggle(id: string) { setSelected((current) => current.includes(id) ? (current.length === 1 ? current : current.filter((item) => item !== id)) : [...current, id]); }
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Progressions to practice</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><Text style={styles.sheetSubtitle}>Choose one or more major-key progressions.</Text><View style={styles.chips}>{CHORD_PROGRESSIONS.map((progression) => <Pressable key={progression.id} onPress={() => toggle(progression.id)} style={[styles.chip, selected.includes(progression.id) && styles.chipSelected]}><Text style={[styles.chipText, selected.includes(progression.id) && styles.chipTextSelected]}>{progression.name}</Text></Pressable>)}</View><Pressable onPress={() => setSelected(CHORD_PROGRESSIONS.map((progression) => progression.id))} style={styles.allButton}><Text style={styles.allButtonText}>Enable all progressions</Text></Pressable><Pressable style={styles.applyButton} onPress={() => onApply({ enabledProgressionIds: selected })}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable></View></View></Modal>;
}

function delay(milliseconds: number) { return new Promise<void>((resolve) => setTimeout(resolve, milliseconds)); }

const styles = StyleSheet.create({ safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 26 }, playButton: { alignItems: 'center', backgroundColor: '#FFD370', borderRadius: 50, height: 112, justifyContent: 'center', width: 112 }, playPressed: { opacity: 0.82, transform: [{ scale: 0.96 }] }, playDisabled: { opacity: 0.62 }, playButtonText: { color: '#17142F', fontSize: 9, fontWeight: '900', letterSpacing: 0.5, marginTop: 5 }, prompt: { color: '#FFFFFF', fontSize: 27, fontWeight: '800', letterSpacing: -0.7, marginTop: 27, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 13, maxWidth: 310, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerDisabled: { opacity: 0.6 }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A', opacity: 1 }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A', opacity: 1 }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 20, fontWeight: '800', marginLeft: 15 }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, sheetSubtitle: { color: '#BDB9D4', fontSize: 14, marginBottom: 18 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 21 }, chip: { backgroundColor: '#39335F', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 }, chipSelected: { backgroundColor: '#7C6DFF' }, chipText: { color: '#D8D4ED', fontSize: 16, fontWeight: '800' }, chipTextSelected: { color: '#FFFFFF' }, allButton: { alignItems: 'center', borderColor: '#5B537F', borderRadius: 13, borderWidth: 1, marginBottom: 13, paddingVertical: 12 }, allButtonText: { color: '#D8D4ED', fontSize: 14, fontWeight: '800' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', gap: 9, justifyContent: 'center', paddingVertical: 16 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' } });
