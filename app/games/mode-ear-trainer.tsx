import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getToneUri } from '@/lib/audio/tone';
import { createModeEarQuestion, modeForId, type ModeEarQuestion } from '@/lib/music/mode-ear-trainer';
import { MODES, SCALE_FAMILIES, type ScaleId } from '@/lib/music/modes';
import { loadModeEarConfig, recordModeEarPractice, saveModeEarConfig, type ModeEarConfig } from '@/lib/storage/mode-ear-trainer';

const DEFAULT_CONFIG: ModeEarConfig = { enabledScaleIds: SCALE_FAMILIES.map((scale) => scale.id), enabledModeIds: MODES.map((mode) => mode.id) };

export default function ModeEarTrainerScreen() {
  const player = useAudioPlayer();
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<ModeEarQuestion>(() => createModeEarQuestion(DEFAULT_CONFIG.enabledModeIds));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);

  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true }); }, []);
  useEffect(() => { void loadModeEarConfig().then((saved) => { if (saved?.enabledModeIds.length) { setConfig(saved); setQuestion(createModeEarQuestion(saved.enabledModeIds)); } setHasLoadedConfig(true); }); }, []);
  useEffect(() => { if (hasLoadedConfig) void saveModeEarConfig(config); }, [config, hasLoadedConfig]);

  const playScale = useCallback(async (round: ModeEarQuestion) => {
    const mode = modeForId(round.modeId);
    if (!mode) return;
    setIsPlaying(true);
    try {
      for (const semitones of mode.semitones) {
        player.pause();
        player.replace({ uri: await getToneUri(round.rootMidi + semitones) });
        player.play();
        await delay(620);
      }
    } finally { setIsPlaying(false); }
  }, [player]);

  useEffect(() => { const timer = setTimeout(() => void playScale(question), 300); return () => clearTimeout(timer); }, [playScale, question]);
  useEffect(() => {
    if (!selectedAnswer) return;
    const timer = setTimeout(() => { setQuestion(createModeEarQuestion(config.enabledModeIds)); setSelectedAnswer(null); }, 1250);
    return () => clearTimeout(timer);
  }, [config.enabledModeIds, selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer || isPlaying) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordModeEarPractice({ id: `mode-ear-${Date.now()}`, recordedAt: new Date().toISOString(), module: 'mode-ear-trainer', question: 'ascending scale mode', selectedAnswer: choice, correctAnswer: question.correctAnswer, isCorrect });
  }

  function applyConfig(nextConfig: ModeEarConfig) {
    setConfig(nextConfig);
    setQuestion(createModeEarQuestion(nextConfig.enabledModeIds));
    setSelectedAnswer(null);
    setSettingsOpen(false);
  }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Mode Ear', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>MODE EAR</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}>
        <Pressable onPress={() => void playScale(question)} disabled={isPlaying} style={({ pressed }) => [styles.playButton, pressed && !isPlaying && styles.playPressed, isPlaying && styles.playDisabled]}><Ionicons name={isPlaying ? 'volume-high' : 'play'} size={35} color="#17142F" /><Text style={styles.playButtonText}>{isPlaying ? 'LISTENING…' : 'PLAY SCALE'}</Text></Pressable>
        <Text style={styles.prompt}>Which mode did you hear?</Text>
        <Text style={styles.instruction}>An ascending scale begins and ends on its tonic. Tap to replay.</Text>
      </View>
      <View style={styles.answers}>{question.answers.map((choice, index) => {
        const isSelected = selectedAnswer === choice; const isCorrect = choice === question.correctAnswer; const showCorrect = selectedAnswer !== null && isCorrect; const showWrong = isSelected && !isCorrect;
        return <Pressable key={choice} disabled={isPlaying} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && !isPlaying && styles.answerPressed, isPlaying && styles.answerDisabled, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}><View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View><Text style={styles.answerText}>{choice}</Text>{showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FFB7B7" />}</Pressable>;
      })}</View>
      <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — it was ${question.correctAnswer}.` : ' '}</Text>
    </View>
    <ModeSettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} />
  </SafeAreaView>;
}

function ModeSettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: ModeEarConfig; onClose: () => void; onApply: (config: ModeEarConfig) => void }) {
  const [draft, setDraft] = useState(config);
  useEffect(() => { if (visible) setDraft(config); }, [config, visible]);
  const activeModes = MODES.filter((mode) => draft.enabledScaleIds.includes(mode.scaleId));
  function toggleScale(scaleId: ScaleId) { setDraft((current) => { const enabledScaleIds = current.enabledScaleIds.includes(scaleId) ? (current.enabledScaleIds.length === 1 ? current.enabledScaleIds : current.enabledScaleIds.filter((id) => id !== scaleId)) : [...current.enabledScaleIds, scaleId]; const allowedModes = MODES.filter((mode) => enabledScaleIds.includes(mode.scaleId)).map((mode) => mode.id); return { enabledScaleIds, enabledModeIds: current.enabledModeIds.filter((id) => allowedModes.includes(id)) }; }); }
  function toggleMode(modeId: string) { setDraft((current) => ({ ...current, enabledModeIds: current.enabledModeIds.includes(modeId) ? (current.enabledModeIds.length === 1 ? current.enabledModeIds : current.enabledModeIds.filter((id) => id !== modeId)) : [...current.enabledModeIds, modeId] })); }
  function enableAll() { setDraft(DEFAULT_CONFIG); }
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Practice settings</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><ScrollView showsVerticalScrollIndicator={false}><Text style={styles.settingTitle}>Scale families</Text><View style={styles.chips}>{SCALE_FAMILIES.map((scale) => <Pressable key={scale.id} onPress={() => toggleScale(scale.id)} style={[styles.chip, draft.enabledScaleIds.includes(scale.id) && styles.chipSelected]}><Text style={[styles.chipText, draft.enabledScaleIds.includes(scale.id) && styles.chipTextSelected]}>{scale.name}</Text></Pressable>)}</View><Text style={styles.settingTitle}>Modes</Text><View style={styles.chips}>{activeModes.map((mode) => <Pressable key={mode.id} onPress={() => toggleMode(mode.id)} style={[styles.chip, draft.enabledModeIds.includes(mode.id) && styles.chipSelected]}><Text style={[styles.chipText, draft.enabledModeIds.includes(mode.id) && styles.chipTextSelected]}>{mode.name}</Text></Pressable>)}</View><Pressable onPress={enableAll} style={styles.allButton}><Text style={styles.allButtonText}>Enable all modes</Text></Pressable></ScrollView><Pressable style={[styles.applyButton, !draft.enabledModeIds.length && styles.applyDisabled]} disabled={!draft.enabledModeIds.length} onPress={() => onApply(draft)}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable></View></View></Modal>;
}

function delay(milliseconds: number) { return new Promise<void>((resolve) => setTimeout(resolve, milliseconds)); }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 22 }, playButton: { alignItems: 'center', backgroundColor: '#89DFFF', borderRadius: 50, height: 112, justifyContent: 'center', width: 112 }, playPressed: { opacity: 0.82, transform: [{ scale: 0.96 }] }, playDisabled: { opacity: 0.62 }, playButtonText: { color: '#17142F', fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginTop: 5 }, prompt: { color: '#FFFFFF', fontSize: 29, fontWeight: '800', letterSpacing: -0.7, marginTop: 27, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 13, maxWidth: 300, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerDisabled: { opacity: 0.6 }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A', opacity: 1 }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A', opacity: 1 }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 18, fontWeight: '800', marginLeft: 15, textTransform: 'capitalize' }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '84%', padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, settingTitle: { color: '#D8D4ED', fontSize: 14, fontWeight: '800', marginBottom: 10 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 }, chip: { backgroundColor: '#39335F', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9 }, chipSelected: { backgroundColor: '#7C6DFF' }, chipText: { color: '#D8D4ED', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }, chipTextSelected: { color: '#FFFFFF' }, allButton: { alignItems: 'center', borderColor: '#5B537F', borderRadius: 13, borderWidth: 1, marginBottom: 22, paddingVertical: 12 }, allButtonText: { color: '#D8D4ED', fontSize: 14, fontWeight: '800' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', gap: 9, justifyContent: 'center', marginTop: 14, paddingVertical: 16 }, applyDisabled: { opacity: 0.5 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' },
});
