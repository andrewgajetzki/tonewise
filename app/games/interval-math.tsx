import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { createIntervalMathQuestion, type IntervalMathQuestion } from '@/lib/music/interval-math';
import { recordIntervalMathPractice } from '@/lib/storage/interval-math';

export default function IntervalMathScreen() {
  const [question, setQuestion] = useState<IntervalMathQuestion>(() => createIntervalMathQuestion());
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!selectedAnswer) return;
    const timer = setTimeout(() => {
      setQuestion(createIntervalMathQuestion());
      setSelectedAnswer(null);
    }, 1250);
    return () => clearTimeout(timer);
  }, [selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordIntervalMathPractice({
      id: `interval-math-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      module: 'interval-math',
      direction: question.direction,
      question: question.prompt,
      selectedAnswer: choice,
      correctAnswer: question.correctAnswer,
      isCorrect,
    });
  }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Interval Math', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>INTERVAL MATH</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}>
        <View style={styles.directionBadge}><Ionicons name="swap-horizontal" size={14} color="#B9F67A" /><Text style={styles.directionText}>{question.direction === 'interval-to-semitones' ? 'NAME → DISTANCE' : 'DISTANCE → NAME'}</Text></View>
        <Text style={styles.prompt}>{question.prompt}</Text>
        <Text style={styles.instruction}>Pick the answer that matches the interval.</Text>
      </View>
      <View style={styles.answers}>{question.answers.map((choice, index) => {
        const isSelected = selectedAnswer === choice;
        const isCorrect = choice === question.correctAnswer;
        const showCorrect = selectedAnswer !== null && isCorrect;
        const showWrong = isSelected && !isCorrect;
        return <Pressable key={choice} onPress={() => answer(choice)} style={({ pressed }) => [styles.answer, pressed && !selectedAnswer && styles.answerPressed, showCorrect && styles.answerCorrect, showWrong && styles.answerWrong]}>
          <View style={[styles.answerNumber, (showCorrect || showWrong) && styles.answerNumberActive]}><Text style={styles.answerNumberText}>{String.fromCharCode(65 + index)}</Text></View>
          <Text style={styles.answerText}>{choice}</Text>
          {showCorrect && <Ionicons name="checkmark-circle" size={24} color="#B9F67A" />}{showWrong && <Ionicons name="close-circle" size={24} color="#FF9A9A" />}
        </Pressable>;
      })}</View>
      <Text style={[styles.feedback, selectedAnswer && (selectedAnswer === question.correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong)]}>{selectedAnswer ? selectedAnswer === question.correctAnswer ? 'Correct! Nice work.' : `Not quite — ${question.correctAnswer} is the answer.` : ' '}</Text>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 30 }, directionBadge: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 14, flexDirection: 'row', gap: 6, marginBottom: 19, paddingHorizontal: 11, paddingVertical: 7 }, directionText: { color: '#B9F67A', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, prompt: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', letterSpacing: -0.7, lineHeight: 37, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, marginTop: 15, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A' }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A' }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 19, fontWeight: '800', marginLeft: 15, textTransform: 'capitalize' }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' },
});
