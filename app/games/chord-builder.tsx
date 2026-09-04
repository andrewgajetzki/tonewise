import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { createChordBuilderQuestion, hasBuiltChord, type ChordBuilderQuestion } from '@/lib/music/chord-builder';
import { recordChordBuilderPractice } from '@/lib/storage/chord-builder';

export default function ChordBuilderScreen() {
  const [question, setQuestion] = useState<ChordBuilderQuestion>(() => createChordBuilderQuestion());
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!isAnswered) return;
    const timer = setTimeout(() => {
      setQuestion(createChordBuilderQuestion());
      setSelectedNotes([]);
      setIsAnswered(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [isAnswered]);

  function toggleNote(note: string) {
    if (isAnswered) return;
    setSelectedNotes((current) => current.includes(note) ? current.filter((item) => item !== note) : [...current, note]);
  }

  function checkAnswer() {
    if (isAnswered || selectedNotes.length === 0) return;
    const isCorrect = hasBuiltChord(question, selectedNotes);
    setIsAnswered(true);
    if (isCorrect) setScore((current) => current + 1);
    void recordChordBuilderPractice({
      id: `chord-builder-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      module: 'chord-builder',
      question: question.chordName,
      selectedAnswer: selectedNotes.join(', '),
      correctAnswer: question.correctNotes.join(', '),
      isCorrect,
    });
  }

  const isCorrect = isAnswered && hasBuiltChord(question, selectedNotes);
  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Chord Builder', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>CHORD BUILDER</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}>
        <Text style={styles.eyebrow}>BUILD THIS CHORD</Text>
        <Text style={styles.chordName}>{question.chordName}</Text>
        <Text style={styles.instruction}>Select every note that belongs in the chord.</Text>
      </View>
      <View style={styles.notes}>{question.availableNotes.map((note) => {
        const selected = selectedNotes.includes(note);
        const shouldRevealCorrect = isAnswered && question.correctNotes.includes(note);
        const isWrong = isAnswered && selected && !question.correctNotes.includes(note);
        return <Pressable key={note} disabled={isAnswered} onPress={() => toggleNote(note)} style={({ pressed }) => [styles.note, selected && styles.noteSelected, shouldRevealCorrect && styles.noteCorrect, isWrong && styles.noteWrong, pressed && !isAnswered && styles.notePressed]}><Text style={[styles.noteText, (selected || shouldRevealCorrect) && styles.noteTextActive]}>{note}</Text></Pressable>;
      })}</View>
      <Pressable disabled={selectedNotes.length === 0 || isAnswered} onPress={checkAnswer} style={({ pressed }) => [styles.checkButton, (selectedNotes.length === 0 || isAnswered) && styles.checkDisabled, pressed && !isAnswered && selectedNotes.length > 0 && styles.checkPressed]}><Text style={styles.checkText}>CHECK CHORD</Text><Ionicons name="checkmark" size={21} color="#17142F" /></Pressable>
      <Text style={[styles.feedback, isAnswered && (isCorrect ? styles.feedbackCorrect : styles.feedbackWrong)]}>{isAnswered ? isCorrect ? 'Correct! That chord is built.' : `Not quite — ${question.chordName} is ${question.correctNotes.join(', ')}.` : ' '}</Text>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 20 }, eyebrow: { color: '#FFD370', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 12 }, chordName: { color: '#FFFFFF', fontSize: 36, fontWeight: '800', letterSpacing: -0.8, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 14, textAlign: 'center' }, notes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 20 }, note: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 16, borderWidth: 1, height: 54, justifyContent: 'center', width: '30%' }, notePressed: { backgroundColor: '#373061', transform: [{ scale: 0.96 }] }, noteSelected: { backgroundColor: '#51497A', borderColor: '#B7B0F4' }, noteCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A' }, noteWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A' }, noteText: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' }, noteTextActive: { color: '#FFFFFF' }, checkButton: { alignItems: 'center', backgroundColor: '#FFD370', borderRadius: 17, flexDirection: 'row', gap: 9, justifyContent: 'center', minHeight: 58 }, checkPressed: { opacity: 0.82, transform: [{ scale: 0.985 }] }, checkDisabled: { opacity: 0.45 }, checkText: { color: '#17142F', fontSize: 16, fontWeight: '900', letterSpacing: 0.4 }, feedback: { fontSize: 14, fontWeight: '700', lineHeight: 20, minHeight: 53, paddingTop: 13, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' },
});
