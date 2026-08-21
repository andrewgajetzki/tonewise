import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { INTERVALS } from '@/lib/music/intervals';
import { createMusicMathQuestion, type MusicMathConfig, type MusicMathQuestion } from '@/lib/music/music-math';
import { loadMusicMathConfig, recordMusicMathPractice, saveMusicMathConfig } from '@/lib/storage/music-math';

const DEFAULT_CONFIG: MusicMathConfig = { startNote: 'random', operation: 'any', unit: 'any', quantity: 'any' };

export default function MusicMathScreen() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<MusicMathQuestion>(() => createMusicMathQuestion(DEFAULT_CONFIG));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [score, setScore] = useState(0);
  const [hasLoadedSettings, setHasLoadedSettings] = useState(false);

  useEffect(() => {
    async function restoreSettings() {
      try {
        const savedConfig = await loadMusicMathConfig();
        if (savedConfig) {
          setConfig(savedConfig);
          setQuestion(createMusicMathQuestion(savedConfig));
        }
      } finally {
        setHasLoadedSettings(true);
      }
    }
    void restoreSettings();
  }, []);

  useEffect(() => {
    if (!hasLoadedSettings) return;
    void saveMusicMathConfig(config);
  }, [config, hasLoadedSettings]);

  useEffect(() => {
    if (!selectedAnswer) return;
    const timer = setTimeout(() => {
      setQuestion(createMusicMathQuestion(config));
      setSelectedAnswer(null);
    }, 1250);
    return () => clearTimeout(timer);
  }, [config, selectedAnswer]);

  function answer(answer: string) {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    const isCorrect = answer === question.correctAnswer;
    if (isCorrect) setScore((current) => current + 1);
    void recordMusicMathPractice({
      id: `music-math-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      module: 'music-math',
      question: question.prompt,
      selectedAnswer: answer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      configuration: config,
    });
  }

  function applyConfig(nextConfig: MusicMathConfig) {
    setConfig(nextConfig);
    setQuestion(createMusicMathQuestion(nextConfig));
    setSelectedAnswer(null);
    setSettingsOpen(false);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Music Math', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} />
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.roundLabel}>MUSIC MATH</Text>
          <View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View>
        </View>
        <View style={styles.questionArea}>
          <Text style={styles.prompt}>{question.prompt}</Text>
          <Text style={styles.instruction}>Choose the note that completes the equation.</Text>
        </View>
        <View style={styles.answers}>
          {question.answers.map((choice, index) => {
            const isSelected = selectedAnswer === choice;
            const isCorrect = choice === question.correctAnswer;
            const showCorrect = selectedAnswer !== null && isCorrect;
            const showWrong = isSelected && !isCorrect;
            return <Pressable key={choice} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && styles.answerPressed, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}>
              <View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View>
              <Text style={styles.answerText}>{choice}</Text>
              {showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}
              {showWrong && <Ionicons name="close-circle" size={24} color="#FF9A9A" />}
            </Pressable>;
          })}
        </View>
        <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — the answer is ${question.correctAnswer}.` : ' '}</Text>
      </View>
      <SettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} />
    </SafeAreaView>
  );
}

function SettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: MusicMathConfig; onClose: () => void; onApply: (config: MusicMathConfig) => void }) {
  const [draft, setDraft] = useState(config);
  useEffect(() => { if (visible) setDraft(config); }, [visible, config]);
  const noteOptions = ['C', 'C♯', 'D♭', 'D', 'D♯', 'E♭', 'E', 'F', 'F♯', 'G♭', 'G', 'G♯', 'A♭', 'A', 'A♯', 'B♭', 'B'];
  const quantities = draft.unit === 'interval' ? INTERVALS : Array.from({ length: 12 }, (_, index) => ({ semitones: index + 1, name: String(index + 1) }));
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <View style={styles.modalOverlay}><View style={styles.sheet}>
      <View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Round settings</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View>
      <SettingRow title="Starting note"><OptionChips options={['Random', ...noteOptions]} selected={draft.startNote === 'random' ? 'Random' : draft.startNote} onSelect={(value) => setDraft({ ...draft, startNote: value === 'Random' ? 'random' : value })} /></SettingRow>
      <SettingRow title="Operation"><OptionChips options={['Any', 'Add', 'Subtract']} selected={draft.operation === 'any' ? 'Any' : draft.operation === 'add' ? 'Add' : 'Subtract'} onSelect={(value) => setDraft({ ...draft, operation: value === 'Any' ? 'any' : value === 'Add' ? 'add' : 'subtract' })} /></SettingRow>
      <SettingRow title="Quantity type"><OptionChips options={['Any', 'Semitones', 'Intervals']} selected={draft.unit === 'any' ? 'Any' : draft.unit === 'semitones' ? 'Semitones' : 'Intervals'} onSelect={(value) => setDraft({ ...draft, unit: value === 'Any' ? 'any' : value === 'Semitones' ? 'semitones' : 'interval', quantity: 'any' })} /></SettingRow>
      <SettingRow title={draft.unit === 'interval' ? 'Interval' : draft.unit === 'semitones' ? 'Semitones' : 'Quantity'}><OptionChips options={['Any', ...(draft.unit === 'any' ? [] : quantities.map((item) => item.name))]} selected={draft.quantity === 'any' ? 'Any' : draft.unit === 'interval' ? INTERVALS.find((item) => item.semitones === draft.quantity)?.name ?? '' : String(draft.quantity)} onSelect={(value) => { const quantity = value === 'Any' ? 'any' : draft.unit === 'interval' ? INTERVALS.find((item) => item.name === value)?.semitones ?? 7 : Number(value); setDraft({ ...draft, quantity }); }} /></SettingRow>
      <Pressable style={styles.applyButton} onPress={() => onApply(draft)}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable>
    </View></View>
  </Modal>;
}

function SettingRow({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.settingRow}><Text style={styles.settingTitle}>{title}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>{children}</ScrollView></View>; }
function OptionChips({ options, selected, onSelect }: { options: string[]; selected: string; onSelect: (value: string) => void }) { return <>{options.map((option) => <Pressable key={option} onPress={() => onSelect(option)} style={[styles.chip, selected === option && styles.chipSelected]}><Text style={[styles.chipText, selected === option && styles.chipTextSelected]}>{option}</Text></Pressable>)}</>; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 30 }, prompt: { color: '#FFFFFF', fontSize: 31, fontWeight: '800', letterSpacing: -0.7, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, marginTop: 15, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A' }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A' }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 21, fontWeight: '800', marginLeft: 15 }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '82%', padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 23 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, settingRow: { marginBottom: 20 }, settingTitle: { color: '#D8D4ED', fontSize: 14, fontWeight: '700', marginBottom: 10 }, chipRow: { gap: 8 }, chip: { backgroundColor: '#39335F', borderRadius: 13, paddingHorizontal: 14, paddingVertical: 10 }, chipSelected: { backgroundColor: '#B9F67A' }, chipText: { color: '#D8D4ED', fontSize: 14, fontWeight: '700', textTransform: 'capitalize' }, chipTextSelected: { color: '#17142F' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', justifyContent: 'center', gap: 9, marginTop: 4, paddingVertical: 16 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' },
});
