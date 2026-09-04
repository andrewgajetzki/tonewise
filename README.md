# Tonewise

  Tonewise is an Expo/React Native app for building music-theory fluency through short, interactive training games.

<img width="300"  alt="Screenshot_20260821_151159_tonewise (1)" src="https://github.com/user-attachments/assets/1c32edee-198f-4d7f-9a2c-7802ec406b05" />


<img width="300" alt="Screenshot_20260821_164844_tonewise" src="https://github.com/user-attachments/assets/921b812e-8e83-41e4-90c3-866f2c765023" />

<img width="300" alt="Screenshot_20260821_164840_tonewise" src="https://github.com/user-attachments/assets/51d96689-7337-46a5-afad-bb985deae8b1" />


## Current games

- **Music Math** — calculate notes by adding or subtracting semitones or named intervals. Starting note, direction, quantity type, and quantity can each be randomized or configured.
- **Interval Math** — practice interval names and their semitone distances in both directions.
- **Interval Ear** — hear two ascending synthesized notes and identify their interval. Choose which intervals to practice, replay the notes, and review answered questions from the score tracker.
- **Mode Ear** — hear an ascending scale and identify its mode. Major, harmonic-minor, and melodic-minor mode families are configurable and enabled by default.
- **Chord Ear** — hear a root-position chord and identify its quality. Triads and seventh chords are configurable and enabled by default.
- **Note Reading** — identify notes displayed on treble or bass staff. Both clefs are configurable and enabled by default.
- **Progression Ear** — hear and identify common major-key chord progressions, including I–V–vi–IV.
- **Circle of Fifths** — quick drills on adjacent keys, key-signature accidentals, and dominant-to-tonic chord movement.
- **Chord Builder** — select the notes that build a named triad or seventh chord.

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
    circle-of-fifths.tsx
    chord-builder.tsx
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
    circle-of-fifths.ts           # Circle/key-signature drill generation
    chord-builder.ts              # Chord-tone drill generation
  storage/
    *.ts                         # AsyncStorage-backed settings and practice history
```

## Adding a game

Add a route under `app/games/`, keep theory/question generation in `lib/music/`, and add a card to `app/index.tsx`. Persist game-specific settings and practice history through a focused module in `lib/storage/` so the local implementation can later be replaced with server syncing.
