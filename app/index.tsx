import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>TRAIN YOUR EAR</Text>
          <Text style={styles.title}>Tonewise</Text>
          <Text style={styles.subtitle}>
            Build lasting musical instincts, one quick game at a time.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choose a game</Text>
          <Text style={styles.gameCount}>2 games</Text>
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
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17142F' },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 30 },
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
    minHeight: 224,
    padding: 18,
    width: '48%',
  },
  gameCardPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  iconCircle: { alignItems: 'center', backgroundColor: '#B9F67A', borderRadius: 17, flexDirection: 'row', height: 62, justifyContent: 'center', marginBottom: 23, width: 62 },
  noteIcon: { marginLeft: -6, marginTop: -1 },
  intervalIconCircle: { backgroundColor: '#FFD370' },
  gameTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  gameDescription: { color: '#BDB9D4', fontSize: 14, marginTop: 6 },
  playRow: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: 'auto' },
  playLabel: { color: '#7C6DFF', fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
});
