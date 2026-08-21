import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { createNoteReadingQuestion, type Clef, type NoteReadingQuestion } from '@/lib/music/note-reading';
import { loadNoteReadingConfig, recordNoteReadingPractice, saveNoteReadingConfig, type NoteReadingConfig } from '@/lib/storage/note-reading';

const DEFAULT_CONFIG: NoteReadingConfig = { enabledClefs: ['treble', 'bass'] };

export default function NoteReadingScreen() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<NoteReadingQuestion>(() => createNoteReadingQuestion(DEFAULT_CONFIG.enabledClefs));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);

  useEffect(() => { void loadNoteReadingConfig().then((saved) => { if (saved?.enabledClefs.length) { setConfig(saved); setQuestion(createNoteReadingQuestion(saved.enabledClefs)); } setHasLoadedConfig(true); }); }, []);
  useEffect(() => { if (hasLoadedConfig) void saveNoteReadingConfig(config); }, [config, hasLoadedConfig]);
  useEffect(() => { if (!selectedAnswer) return; const timer = setTimeout(() => { setQuestion(createNoteReadingQuestion(config.enabledClefs)); setSelectedAnswer(null); }, 1250); return () => clearTimeout(timer); }, [config.enabledClefs, selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordNoteReadingPractice({ id: `note-reading-${Date.now()}`, recordedAt: new Date().toISOString(), module: 'note-reading', question: `${question.clef} clef note`, selectedAnswer: choice, correctAnswer: question.correctAnswer, isCorrect });
  }

  function applyConfig(nextConfig: NoteReadingConfig) { setConfig(nextConfig); setQuestion(createNoteReadingQuestion(nextConfig.enabledClefs)); setSelectedAnswer(null); setSettingsOpen(false); }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Note Reading', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>NOTE READING</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}><Text style={styles.clefLabel}>{question.clef === 'treble' ? 'TREBLE CLEF' : 'BASS CLEF'}</Text><Staff clef={question.clef} position={question.note.position} /><Text style={styles.prompt}>Which note is this?</Text></View>
      <View style={styles.answers}>{question.answers.map((choice, index) => { const isSelected = selectedAnswer === choice; const isCorrect = choice === question.correctAnswer; const showCorrect = selectedAnswer !== null && isCorrect; const showWrong = isSelected && !isCorrect; return <Pressable key={choice} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && styles.answerPressed, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}><View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View><Text style={styles.answerText}>{choice}</Text>{showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FFB7B7" />}</Pressable>; })}</View>
      <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — this is ${question.correctAnswer}.` : ' '}</Text>
    </View>
    <NoteSettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} />
  </SafeAreaView>;
}

function Staff({ clef, position }: { clef: Clef; position: number }) {
  const noteTop = 125 - position * 11 - 10.5;
  const ledgerPositions = position <= -2 ? [-2] : position >= 10 ? [10] : [];
  return <View style={styles.staffWrap}><Text style={styles.clefSymbol}>{clef === 'treble' ? '𝄞' : '𝄢'}</Text><View style={styles.staff}>{[0, 1, 2, 3, 4].map((line) => <View key={line} style={[styles.staffLine, { top: 37 + line * 22 }]} />)}{ledgerPositions.map((ledgerPosition) => <View key={ledgerPosition} style={[styles.ledgerLine, { top: 125 - ledgerPosition * 11 }]} />)}<View style={[styles.noteHead, { top: noteTop }]} /><View style={[styles.stem, { top: noteTop - 45, height: 47 }]} /></View></View>;
}

function NoteSettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: NoteReadingConfig; onClose: () => void; onApply: (config: NoteReadingConfig) => void }) {
  const [selected, setSelected] = useState(config.enabledClefs);
  useEffect(() => { if (visible) setSelected(config.enabledClefs); }, [config.enabledClefs, visible]);
  function toggle(clef: Clef) { setSelected((current) => current.includes(clef) ? (current.length === 1 ? current : current.filter((item) => item !== clef)) : [...current, clef]); }
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Clefs to practice</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><Text style={styles.sheetSubtitle}>Choose one or both clefs.</Text><View style={styles.chips}>{(['treble', 'bass'] as Clef[]).map((clef) => <Pressable key={clef} onPress={() => toggle(clef)} style={[styles.chip, selected.includes(clef) && styles.chipSelected]}><Text style={[styles.chipText, selected.includes(clef) && styles.chipTextSelected]}>{clef} clef</Text></Pressable>)}</View><Pressable onPress={() => setSelected(['treble', 'bass'])} style={styles.allButton}><Text style={styles.allButtonText}>Enable both clefs</Text></Pressable><Pressable style={styles.applyButton} onPress={() => onApply({ enabledClefs: selected })}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable></View></View></Modal>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 16 }, clefLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 6 }, staffWrap: { alignItems: 'center', height: 195, justifyContent: 'center', width: '100%' }, clefSymbol: { color: '#FFFFFF', fontSize: 70, left: 10, position: 'absolute', top: 51, zIndex: 2 }, staff: { height: 185, width: '88%' }, staffLine: { backgroundColor: '#E8E5F6', height: 1.5, left: 0, position: 'absolute', right: 0 }, ledgerLine: { backgroundColor: '#E8E5F6', height: 1.5, left: '43%', position: 'absolute', width: 48 }, noteHead: { backgroundColor: '#B9F67A', borderRadius: 14, height: 21, left: '48%', position: 'absolute', transform: [{ rotate: '-18deg' }], width: 28, zIndex: 2 }, stem: { backgroundColor: '#B9F67A', left: '55%', position: 'absolute', width: 3, zIndex: 1 }, prompt: { color: '#FFFFFF', fontSize: 27, fontWeight: '800', letterSpacing: -0.7, marginTop: 11, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 58, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A' }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A' }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 20, fontWeight: '800', marginLeft: 15 }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 37, paddingTop: 11, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, sheetSubtitle: { color: '#BDB9D4', fontSize: 14, marginBottom: 18 }, chips: { flexDirection: 'row', gap: 8, marginBottom: 21 }, chip: { backgroundColor: '#39335F', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 }, chipSelected: { backgroundColor: '#7C6DFF' }, chipText: { color: '#D8D4ED', fontSize: 14, fontWeight: '700', textTransform: 'capitalize' }, chipTextSelected: { color: '#FFFFFF' }, allButton: { alignItems: 'center', borderColor: '#5B537F', borderRadius: 13, borderWidth: 1, marginBottom: 13, paddingVertical: 12 }, allButtonText: { color: '#D8D4ED', fontSize: 14, fontWeight: '800' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', gap: 9, justifyContent: 'center', paddingVertical: 16 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' },
});
