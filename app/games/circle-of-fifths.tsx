import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { createCircleOfFifthsQuestion, type CircleOfFifthsQuestion } from '@/lib/music/circle-of-fifths';
import { recordCircleOfFifthsPractice } from '@/lib/storage/circle-of-fifths';

const CATEGORY_LABELS: Record<CircleOfFifthsQuestion['category'], string> = {
  'related-key': 'RELATED KEYS',
  'key-signature': 'KEY SIGNATURES',
  'chord-movement': 'CHORD MOVEMENT',
};

export default function CircleOfFifthsScreen() {
  const [question, setQuestion] = useState<CircleOfFifthsQuestion>(() => createCircleOfFifthsQuestion());
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!selectedAnswer) return;
    const timer = setTimeout(() => {
      setQuestion(createCircleOfFifthsQuestion());
      setSelectedAnswer(null);
    }, 1250);
    return () => clearTimeout(timer);
  }, [selectedAnswer]);

  function answer(choice: string) {
    if (selectedAnswer) return;
    const isCorrect = choice === question.correctAnswer;
    setSelectedAnswer(choice);
    if (isCorrect) setScore((current) => current + 1);
    void recordCircleOfFifthsPractice({
      id: `circle-of-fifths-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      module: 'circle-of-fifths',
      category: question.category,
      question: question.prompt,
      selectedAnswer: choice,
      correctAnswer: question.correctAnswer,
      isCorrect,
    });
  }

  return <SafeAreaView style={styles.safeArea}>
    <Stack.Screen options={{ title: 'Circle of Fifths', headerStyle: { backgroundColor: '#17142F' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
    <View style={styles.container}>
      <View style={styles.topRow}><Text style={styles.roundLabel}>CIRCLE OF FIFTHS</Text><View style={styles.score}><Ionicons name="sparkles" size={14} color="#B9F67A" /><Text style={styles.scoreText}>{score}</Text></View></View>
      <View style={styles.questionArea}>
        <View style={styles.categoryBadge}><Ionicons name="sync" size={14} color="#B9F67A" /><Text style={styles.categoryText}>{CATEGORY_LABELS[question.category]}</Text></View>
        <Text style={styles.prompt}>{question.prompt}</Text>
        <Text style={styles.instruction}>{question.instruction}</Text>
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
  safeArea: { flex: 1, backgroundColor: '#17142F' }, container: { flex: 1, padding: 24 }, topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, roundLabel: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, score: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 16, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 6 }, scoreText: { color: '#FFFFFF', fontWeight: '800' }, questionArea: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 30 }, categoryBadge: { alignItems: 'center', backgroundColor: '#282348', borderRadius: 14, flexDirection: 'row', gap: 6, marginBottom: 19, paddingHorizontal: 11, paddingVertical: 7 }, categoryText: { color: '#B9F67A', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, prompt: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', letterSpacing: -0.7, lineHeight: 35, textAlign: 'center' }, instruction: { color: '#BDB9D4', fontSize: 15, lineHeight: 21, marginTop: 15, textAlign: 'center' }, answers: { gap: 11 }, answer: { alignItems: 'center', backgroundColor: '#282348', borderColor: '#3A3461', borderRadius: 18, borderWidth: 1, flexDirection: 'row', minHeight: 64, paddingHorizontal: 14 }, answerPressed: { backgroundColor: '#373061', transform: [{ scale: 0.985 }] }, answerCorrect: { backgroundColor: '#284430', borderColor: '#B9F67A' }, answerWrong: { backgroundColor: '#512C3B', borderColor: '#FF9A9A' }, answerNumber: { alignItems: 'center', backgroundColor: '#3C365E', borderRadius: 13, height: 27, justifyContent: 'center', width: 27 }, answerNumberActive: { backgroundColor: '#17142F' }, answerNumberText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' }, answerText: { color: '#FFFFFF', flex: 1, fontSize: 16, fontWeight: '800', marginLeft: 15 }, feedback: { fontSize: 14, fontWeight: '700', minHeight: 42, paddingTop: 14, textAlign: 'center' }, feedbackCorrect: { color: '#B9F67A' }, feedbackWrong: { color: '#FFB7B7' },
});
