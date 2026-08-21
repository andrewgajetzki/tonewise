import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Dimensions, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const GAME_CARD_WIDTH = (Dimensions.get('window').width - 48 - 28) / 3;

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>TRAIN YOUR EAR</Text>
          <Text style={styles.title}>Tonewise</Text>
          <Text style={styles.subtitle}>
            Build lasting musical instincts, one quick game at a time.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choose a game</Text>
          <Text style={styles.gameCount}>7 games</Text>
        </View>

        <View style={styles.grid}>
          <Link href="/games/music-math" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={styles.iconCircle}>
                <Ionicons name="add" size={32} color="#17142F" />
                <Ionicons name="musical-note" size={25} color="#17142F" style={styles.noteIcon} />
              </View>
              <Text style={styles.gameTitle}>Music Math</Text>
              <Text style={styles.gameDescription}>Learn notes and semitones</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/interval-math" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.intervalIconCircle]}>
                <Ionicons name="swap-horizontal" size={31} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Interval Math</Text>
              <Text style={styles.gameDescription}>Learn intervals and distances</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/interval-ear-trainer" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.earIconCircle]}>
                <Ionicons name="ear" size={27} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Interval Ear</Text>
              <Text style={styles.gameDescription}>Hear and name intervals</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/mode-ear-trainer" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.modeIconCircle]}>
                <Ionicons name="musical-notes" size={25} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Mode Ear</Text>
              <Text style={styles.gameDescription}>Hear and identify modes</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/chord-ear-trainer" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.chordIconCircle]}>
                <Ionicons name="layers" size={25} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Chord Ear</Text>
              <Text style={styles.gameDescription}>Hear and identify chords</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/note-reading" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.noteReadingIconCircle]}>
                <Ionicons name="reader" size={24} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Note Reading</Text>
              <Text style={styles.gameDescription}>Read treble and bass notes</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
          <Link href="/games/chord-progression-ear" asChild>
            <Pressable style={({ pressed }) => [styles.gameCard, pressed && styles.gameCardPressed]}>
              <View style={[styles.iconCircle, styles.progressionIconCircle]}>
                <Ionicons name="git-branch" size={25} color="#17142F" />
              </View>
              <Text style={styles.gameTitle}>Progression Ear</Text>
              <Text style={styles.gameDescription}>Hear common chord patterns</Text>
              <View style={styles.playRow}>
                <Text style={styles.playLabel}>PLAY</Text>
                <Ionicons name="arrow-forward" size={16} color="#7C6DFF" />
              </View>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' },
  container: { paddingBottom: 30, paddingHorizontal: 24, paddingTop: 30 },
  hero: { marginBottom: 42 },
  eyebrow: { color: '#B7B0F4', fontSize: 11, fontWeight: '800', letterSpacing: 1.8, marginBottom: 9 },
  title: { color: '#FFFFFF', fontSize: 42, fontWeight: '800', letterSpacing: -1.2 },
  subtitle: { color: '#BDB9D4', fontSize: 16, lineHeight: 23, marginTop: 12, maxWidth: 290 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  sectionTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  gameCount: { color: '#9992C2', fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  gameCard: {
    backgroundColor: '#282348',
    borderColor: '#39335F',
    borderRadius: 24,
    borderWidth: 1,
    minHeight: 178,
    padding: 12,
    width: GAME_CARD_WIDTH,
  },
  gameCardPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  iconCircle: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 14, flexDirection: 'row', height: 50, justifyContent: 'center', marginBottom: 16, width: 50 },
  noteIcon: { marginLeft: -6, marginTop: -1 },
  intervalIconCircle: { backgroundColor: '#FFD370' },
  earIconCircle: { backgroundColor: '#89DFFF' },
  modeIconCircle: { backgroundColor: '#FFA7DD' },
  chordIconCircle: { backgroundColor: '#B9F67A' },
  noteReadingIconCircle: { backgroundColor: '#FFD370' },
  progressionIconCircle: { backgroundColor: '#89DFFF' },
  gameTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  gameDescription: { color: '#BDB9D4', fontSize: 11, lineHeight: 15, marginTop: 5 },
  playRow: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: 'auto' },
  playLabel: { color: '#7C6DFF', fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
});
