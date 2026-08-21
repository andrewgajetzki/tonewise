import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { getToneUri } from '@/lib/audio/tone';
import { chordForId, createChordEarQuestion, type ChordEarQuestion } from '@/lib/music/chord-ear-trainer';
import { CHORD_TYPES } from '@/lib/music/chords';
import { loadChordEarConfig, recordChordEarPractice, saveChordEarConfig, type ChordEarConfig } from '@/lib/storage/chord-ear-trainer';

const DEFAULT_CONFIG: ChordEarConfig = { enabledChordIds: CHORD_TYPES.map((chord) => chord.id) };

export default function ChordEarTrainerScreen() {
  const firstVoice = useAudioPlayer();
  const secondVoice = useAudioPlayer();
  const thirdVoice = useAudioPlayer();
  const fourthVoice = useAudioPlayer();
  const players = useMemo(() => [firstVoice, secondVoice, thirdVoice, fourthVoice], [firstVoice, secondVoice, thirdVoice, fourthVoice]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [question, setQuestion] = useState<ChordEarQuestion>(() => createChordEarQuestion(DEFAULT_CONFIG.enabledChordIds));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);

  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true }); }, []);
  useEffect(() => { void loadChordEarConfig().then((saved) => { if (saved?.enabledChordIds.length) { setConfig(saved); setQuestion(createChordEarQuestion(saved.enabledChordIds)); } setHasLoadedConfig(true); }); }, []);
  useEffect(() => { if (hasLoadedConfig) void saveChordEarConfig(config); }, [config, hasLoadedConfig]);

  const playChord = useCallback(async (round: ChordEarQuestion) => {
    const chord = chordForId(round.chordId);
    if (!chord) return;
    setIsPlaying(true);
    try {
      const uris = await Promise.all(chord.semitones.map((semitones) => getToneUri(round.rootMidi + semitones)));
      players.forEach((player) => player.pause());
      for (const uri of uris) {
        firstVoice.replace({ uri });
        firstVoice.play();
        await delay(620);
      }
      players.forEach((player) => player.pause());
      uris.forEach((uri, index) => { players[index].replace({ uri }); players[index].play(); });
      await delay(760);
    } finally { setIsPlaying(false); }
  }, [firstVoice, players]);

  useEffect(() => { const timer = setTimeout(() => void playChord(question), 300); return () => clearTimeout(timer); }, [playChord, question]);
  useEffect(() => { if (!selectedAnswer) return; const timer = setTimeout(() => { setQuestion(createChordEarQuestion(config.enabledChordIds)); setSelectedAnswer(null); }, 1250); return () => clearTimeout(timer); }, [config.enabledChordIds, selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer || isPlaying) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordChordEarPractice({ id: `chord-ear-${Date.now()}`, recordedAt: new Date().toISOString(), module: 'chord-ear-trainer', question: 'root-position chord quality', selectedAnswer: choice, correctAnswer: question.correctAnswer, isCorrect });
  }

  function applyConfig(nextConfig: ChordEarConfig) { setConfig(nextConfig); setQuestion(createChordEarQuestion(nextConfig.enabledChordIds)); setSelectedAnswer(null); setSettingsOpen(false); }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Chord Ear', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false, headerRight: () => <Pressable hitSlop={12} onPress={() => setSettingsOpen(true)}><Ionicons name="options-outline" size={24} color="#FFFFFF" /></Pressable> }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>CHORD EAR</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}><Pressable onPress={() => void playChord(question)} disabled={isPlaying} style={({ pressed }) => [styles.playButton, pressed && !isPlaying && styles.playPressed, isPlaying && styles.playDisabled]}><Ionicons name={isPlaying ? 'volume-high' : 'play'} size={35} color="#17142F" /><Text style={styles.playButtonText}>{isPlaying ? 'LISTENING…' : 'PLAY CHORD'}</Text></Pressable><Text style={styles.prompt}>What chord did you hear?</Text><Text style={styles.instruction}>Notes are played together in root position. Tap to replay.</Text></View>
      <View style={styles.answers}>{question.answers.map((choice, index) => { const isSelected = selectedAnswer === choice; const isCorrect = choice === question.correctAnswer; const showCorrect = selectedAnswer !== null && isCorrect; const showWrong = isSelected && !isCorrect; return <Pressable key={choice} disabled={isPlaying} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && !isPlaying && styles.answerPressed, isPlaying && styles.answerDisabled, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}><View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View><Text style={styles.answerText}>{choice}</Text>{showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FFB7B7" />}</Pressable>; })}</View>
      <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — it was ${question.correctAnswer}.` : ' '}</Text>
    </View>
    <ChordSettingsModal visible={settingsOpen} config={config} onClose={() => setSettingsOpen(false)} onApply={applyConfig} />
  </SafeAreaView>;
}

function ChordSettingsModal({ visible, config, onClose, onApply }: { visible: boolean; config: ChordEarConfig; onClose: () => void; onApply: (config: ChordEarConfig) => void }) {
  const [selected, setSelected] = useState(config.enabledChordIds);
  useEffect(() => { if (visible) setSelected(config.enabledChordIds); }, [config.enabledChordIds, visible]);
  function toggle(chordId: string) { setSelected((current) => current.includes(chordId) ? (current.length === 1 ? current : current.filter((id) => id !== chordId)) : [...current, chordId]); }
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalOverlay}><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Chords to practice</Text><Pressable onPress={onClose}><Ionicons name="close" size={24} color="#FFFFFF" /></Pressable></View><Text style={styles.sheetSubtitle}>Choose one or more root-position chord types.</Text><View style={styles.chips}>{CHORD_TYPES.map((chord) => <Pressable key={chord.id} onPress={() => toggle(chord.id)} style={[styles.chip, selected.includes(chord.id) && styles.chipSelected]}><Text style={[styles.chipText, selected.includes(chord.id) && styles.chipTextSelected]}>{chord.name}</Text></Pressable>)}</View><Pressable onPress={() => setSelected(CHORD_TYPES.map((chord) => chord.id))} style={styles.allButton}><Text style={styles.allButtonText}>Enable all chords</Text></Pressable><Pressable style={styles.applyButton} onPress={() => onApply({ enabledChordIds: selected })}><Text style={styles.applyText}>Start round</Text><Ionicons name="arrow-forward" size={20} color="#17142F" /></Pressable></View></View></Modal>;
}

function delay(milliseconds: number) { return new Promise<void>((resolve) => setTimeout(resolve, milliseconds)); }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 26 }, playButton: { alignItems: 'center', backgroundColor: '#FFA7DD', borderRadius: 50, height: 112, justifyContent: 'center', width: 112 }, playPressed: { opacity: 0.82, transform: [{ scale: 0.96 }] }, playDisabled: { opacity: 0.62 }, playButtonText: { color: '#17142F', fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginTop: 5 }, prompt: { color: '#FFFFFF', fontSize: 29, fontWeight: '800', letterSpacing: -0.7, marginTop: 27, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 13, maxWidth: 300, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerDisabled: { opacity: 0.6 }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A', opacity: 1 }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A', opacity: 1 }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 19, fontWeight: '800', marginLeft: 15 }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' }, modalOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', flex: 1, justifyContent: 'flex-end' }, sheet: { backgroundColor: '#282348', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 32 }, sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, sheetSubtitle: { color: '#BDB9D4', fontSize: 14, marginBottom: 18 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 21 }, chip: { backgroundColor: '#39335F', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 }, chipSelected: { backgroundColor: '#7C6DFF' }, chipText: { color: '#D8D4ED', fontSize: 13, fontWeight: '700' }, chipTextSelected: { color: '#FFFFFF' }, allButton: { alignItems: 'center', borderColor: '#5B537F', borderRadius: 13, borderWidth: 1, marginBottom: 13, paddingVertical: 12 }, allButtonText: { color: '#D8D4ED', fontSize: 14, fontWeight: '800' }, applyButton: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 16, flexDirection: 'row', gap: 9, justifyContent: 'center', paddingVertical: 16 }, applyText: { color: '#17142F', fontSize: 16, fontWeight: '800' },
});
