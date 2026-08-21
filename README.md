# Tonewise

Tonewise is an Expo/React Native app for building music-theory fluency through short, interactive training games.

## Current games

- **Music Math** — calculate notes by adding or subtracting semitones or named intervals. Starting note, direction, quantity type, and quantity can each be randomized or configured.
- **Interval Math** — practice interval names and their semitone distances in both directions.
- **Interval Ear** — hear two ascending synthesized notes and identify their interval. Choose which intervals to practice, replay the notes, and review answered questions from the score tracker.
- **Mode Ear** — hear an ascending scale and identify its mode. Major, harmonic-minor, and melodic-minor mode families are configurable and enabled by default.
- **Chord Ear** — hear a root-position chord and identify its quality. Triads and seventh chords are configurable and enabled by default.
- **Note Reading** — identify notes displayed on treble or bass staff. Both clefs are configurable and enabled by default.
- **Progression Ear** — hear and identify common major-key chord progressions, including I–V–vi–IV.

Practice attempts are saved locally on the device. Each record includes its timestamp, module, question, selected answer, correct answer, and result. Music Math and Interval Ear settings are also persisted locally.

## Development

Install dependencies and start the development server:

```bash
npm install
npx expo start
```

Useful scripts:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

Interval Ear uses `expo-audio` and `expo-file-system` to synthesize and cache WAV tones locally. After changing native dependencies, create and install a new Android/iOS development or EAS build before testing that feature on device.

## Project structure

```text
app/
  _layout.tsx                    # Expo Router stack
  index.tsx                      # Game-library home screen
  games/
    music-math.tsx
    interval-math.tsx
    interval-ear-trainer.tsx
    mode-ear-trainer.tsx
    chord-ear-trainer.tsx
    note-reading.tsx
    chord-progression-ear.tsx
lib/
  audio/
    tone.ts                      # Local synthesized WAV tone generation
  music/
    notes.ts                     # Note spelling and pitch-class utilities
    intervals.ts                 # Interval definitions
    music-math.ts                # Music Math question generation
    interval-math.ts             # Interval Math question generation
    interval-ear-trainer.ts      # Ear-training question generation
    modes.ts                     # Scale families and mode definitions
    mode-ear-trainer.ts          # Mode Ear question generation
    chords.ts                    # Chord-quality definitions
    chord-ear-trainer.ts         # Chord Ear question generation
    note-reading.ts              # Staff-note question generation
    chord-progressions.ts        # Common progression definitions
  storage/
    *.ts                         # AsyncStorage-backed settings and practice history
```

## Adding a game

Add a route under `app/games/`, keep theory/question generation in `lib/music/`, and add a card to `app/index.tsx`. Persist game-specific settings and practice history through a focused module in `lib/storage/` so the local implementation can later be replaced with server syncing.
