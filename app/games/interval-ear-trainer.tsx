import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getToneUri } from '@/lib/audio/tone';
import { createIntervalEarQuestion, type IntervalEarQuestion } from '@/lib/music/interval-ear-trainer';
import { INTERVALS } from '@/lib/music/intervals';
import { loadIntervalEarConfig, loadIntervalEarHistory, recordIntervalEarPractice, saveIntervalEarConfig, type IntervalEarConfig, type IntervalEarPracticeRecord } from '@/lib/storage/interval-ear-trainer';

const DEFAULT_CONFIG: IntervalEarConfig = { enabledSemitones: INTERVALS.map((interval) => interval.semitones) };

export default function IntervalEarTrainerScreen() {
  const player = useAudioPlayer();
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<IntervalEarQuestion>(() => createIntervalEarQuestion(DEFAULT_CONFIG.enabledSemitones));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<IntervalEarPracticeRecord[]>([]);
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);

  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true }); }, []);
  useEffect(() => { void loadIntervalEarConfig().then((savedConfig) => { if (savedConfig?.enabledSemitones.length) { setConfig(savedConfig); setQuestion(createIntervalEarQuestion(savedConfig.enabledSemitones)); } setHasLoadedConfig(true); }); }, []);
  useEffect(() => { if (hasLoadedConfig) void saveIntervalEarConfig(config); }, [config, hasLoadedConfig]);

  const playNotes = useCallback(async (round: IntervalEarQuestion) => {
    setIsPlaying(true);
    try {
      player.pause();
      player.replace({ uri: await getToneUri(round.rootMidi) });
      player.play();
      await delay(760);
      player.replace({ uri: await getToneUri(round.targetMidi) });
      player.play();
      await delay(700);
    } finally {
      setIsPlaying(false);
    }
  }, [player]);

  useEffect(() => {
    const timer = setTimeout(() => void playNotes(question), 300);
    return () => clearTimeout(timer);
  }, [playNotes, question]);

  useEffect(() => {
    if (!selectedAnswer) return;
    const timer = setTimeout(() => {
      setQuestion(createIntervalEarQuestion(config.enabledSemitones));
      setSelectedAnswer(null);
    }, 1250);
    return () => clearTimeout(timer);
  }, [config.enabledSemitones, selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer || isPlaying) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordIntervalEarPractice({ id: `interval-ear-${Date.now()}`, recordedAt: new Date().toISOString(), module: 'interval-ear-trainer', question: 'ascending interval', selectedAnswer: choice, correctAnswer: question.correctAnswer, isCorrect });
  }

  async function openHistory() {
    setHistory(await loadIntervalEarHistory());
    setHistoryOpen(true);
  }

  function applyConfig(nextConfig: IntervalEarConfig) {
    setConfig(nextConfig);
    setQuestion(createIntervalEarQuestion(nextConfig.enabledSemitones));
    setSelectedAnswer(null);
    setSettingsOpen(false);
  }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Interval Ear', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>INTERVAL EAR</Text><Pressable onPress={() => void openHistory()} style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text><Ionicons name="time-outline" size={14} color="#B9F67A" /></Pressable></View>
      <View style={styles.questionArea}>
        <Pressable onPress={() => void playNotes(question)} disabled={isPlaying} style={({ pressed }) => [styles.playButton, pressed && !isPlaying && styles.playButtonPressed, isPlaying && styles.playButtonDisabled]}><Ionicons name={isPlaying ? 'volume-high' : 'play'} size={35} color="#17142F" /><Text style={styles.playButtonText}>{isPlaying ? 'LISTENING…' : 'PLAY NOTES'}</Text></Pressable>
        <Text style={styles.prompt}>What interval did you hear?</Text>
        <Text style={styles.instruction}>Two notes play in ascending order. Tap to replay whenever you need.</Text>
      </View>
      <View style={styles.answers}>{question.answers.map((choice, index) => {
        const isSelected = selectedAnswer === choice; const isCorrect = choice === question.correctAnswer; const showCorrect = selectedAnswer !== null && isCorrect; const showWrong = isSelected && !isCorrect;
        return <Pressable key={choice} disabled={isPlaying} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && !isPlaying && styles.answerPressed, isPlaying && styles.answerDisabled, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}><View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View><Text style={styles.answerText}>{choice}</Text>{showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FF9A9A" />}</Pressable>;
      })}</View>
      <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — it was a ${question.correctAnswer}.` : ' '}</Text>
    </View>
    <IntervalSettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} />
    <HistoryModal visible={historyOpen} history={history} onClose={() => setHistoryOpen(false)} />
  </SafeAreaView>;
}

function IntervalSettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: IntervalEarConfig; onClose: () => void; onApply: (config: IntervalEarConfig) => void }) {
  const [selected, setSelected] = useState(config.enabledSemitones);
  useEffect(() => { if (visible) setSelected(config.enabledSemitones); }, [config.enabledSemitones, visible]);
  const allSelected = selected.length === INTERVALS.length;
  function toggle(semitones: number) { setSelected((current) => current.includes(semitones) ? (current.length === 1 ? current : current.filter((item) => item !== semitones)) : [...current, semitones]); }
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Intervals to practice</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><Text style={styles.sheetSubtitle}>Choose one or more ascending intervals.</Text><Pressable onPress={() => setSelected(INTERVALS.map((interval) => interval.semitones))} style={[styles.allButton, allSelected && styles.allButtonActive]}><Text style={[styles.allButtonText, allSelected && styles.allButtonTextActive]}>All intervals</Text><Ionicons name={allSelected ? 'checkmark-circle' : 'ellipse-outline'} size={19} color={allSelected ? '#17142F' : '#D8D4ED'} /></Pressable><View style={styles.intervalChips}>{INTERVALS.map((interval) => <Pressable key={interval.semitones} onPress={() => toggle(interval.semitones)} style={[styles.chip, selected.includes(interval.semitones) && styles.chipSelected]}><Text style={[styles.chipText, selected.includes(interval.semitones) && styles.chipTextSelected]}>{interval.name}</Text></Pressable>)}</View><Pressable style={styles.applyButton} onPress={() => onApply({ enabledSemitones: selected })}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable></View></View></Modal>;
}

function HistoryModal({ visible, history, onClose }: { visible: boolean; history: IntervalEarPracticeRecord[]; onClose: () => void }) {
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.historySheet}><View style={styles.sheetHeader}><View><Text style={styles.sheetTitle}>Practice history</Text><Text style={styles.historySubtitle}>{history.length} answered question{history.length === 1 ? '' : 's'}</Text></View><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><ScrollView showsVerticalScrollIndicator={false}>{history.length === 0 ? <Text style={styles.emptyHistory}>Your answered intervals will appear here.</Text> : [...history].reverse().map((record) => <View key={record.id} style={styles.historyRow}><View style={[styles.historyIcon, record.isCorrect ? styles.historyCorrect : styles.historyWrong]}><Ionicons name={record.isCorrect ? 'checkmark' : 'close'} size={17} color={record.isCorrect ? '#B9F67A' : '#FFB7B7'} /></View><View style={styles.historyText}><Text style={styles.historyQuestion}>Ascending interval</Text><Text style={styles.historyAnswer}>You chose {record.selectedAnswer}</Text><Text style={styles.historyCorrectAnswer}>Answer: {record.correctAnswer}</Text></View><Text style={styles.historyDate}>{new Date(record.recordedAt).toLocaleDateString()}</Text></View>)}</ScrollView></View></View></Modal>;
}

function delay(milliseconds: number) { return new Promise<void>((resolve) => setTimeout(resolve, milliseconds)); }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 26 }, playButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 50, height: 112, justifyContent: 'center', width: 112 }, playButtonPressed: { opacity: 0.82, transform: [{ scale: 0.96 }] }, playButtonDisabled: { opacity: 0.62 }, playButtonText: { color: '#17142F', fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginTop: 5 }, prompt: { color: '#FFFFFF', fontSize: 29, fontWeight: '800', letterSpacing: -0.7, marginTop: 27, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 13, maxWidth: 300, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerDisabled: { opacity: 0.6 }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A', opacity: 1 }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A', opacity: 1 }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 19, fontWeight: '800', marginLeft: 15, textTransform: 'capitalize' }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 32 }, historySheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '78%', padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, sheetSubtitle: { color: '#BDB9D4', fontSize: 14, marginBottom: 18 }, allButton: { alignItems: 'center', backgroundColor: '#39335F', borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, paddingHorizontal: 14, paddingVertical: 13 }, allButtonActive: { backgroundColor: '#B9F67A' }, allButtonText: { color: '#D8D4ED', fontSize: 15, fontWeight: '800' }, allButtonTextActive: { color: '#17142F' }, intervalChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 23 }, chip: { backgroundColor: '#39335F', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9 }, chipSelected: { backgroundColor: '#7C6DFF' }, chipText: { color: '#D8D4ED', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }, chipTextSelected: { color: '#FFFFFF' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', gap: 9, justifyContent: 'center', paddingVertical: 16 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' }, historySubtitle: { color: '#BDB9D4', fontSize: 13, marginTop: 3 }, emptyHistory: { color: '#BDB9D4', fontSize: 15, paddingVertical: 28, textAlign: 'center' }, historyRow: { alignItems: 'flex-start', borderBottomColor: '#39335F', borderBottomWidth: 1, flexDirection: 'row', gap: 10, paddingVertical: 14 }, historyIcon: { alignItems: 'center', borderRadius: 13, height: 26, justifyContent: 'center', width: 26 }, historyCorrect: { backgroundColor: '#284430' }, historyWrong: { backgroundColor: '#512C3B' }, historyText: { flex: 1 }, historyQuestion: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' }, historyAnswer: { color: '#D8D4ED', fontSize: 13, marginTop: 3, textTransform: 'capitalize' }, historyCorrectAnswer: { color: '#9992C2', fontSize: 12, marginTop: 2, textTransform: 'capitalize' }, historyDate: { color: '#9992C2', fontSize: 11, marginTop: 2 },
});
