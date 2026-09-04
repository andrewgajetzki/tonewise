export type CircleKey = {
  name: string;
  signature: string;
};

export const CIRCLE_OF_FIFTHS: readonly CircleKey[] = [
  { name: 'C', signature: 'No sharps or flats' },
  { name: 'G', signature: '1 sharp — F♯' },
  { name: 'D', signature: '2 sharps — F♯, C♯' },
  { name: 'A', signature: '3 sharps — F♯, C♯, G♯' },
  { name: 'E', signature: '4 sharps — F♯, C♯, G♯, D♯' },
  { name: 'B', signature: '5 sharps — F♯, C♯, G♯, D♯, A♯' },
  { name: 'F♯', signature: '6 sharps — F♯, C♯, G♯, D♯, A♯, E♯' },
  { name: 'D♭', signature: '5 flats — B♭, E♭, A♭, D♭, G♭' },
  { name: 'A♭', signature: '4 flats — B♭, E♭, A♭, D♭' },
  { name: 'E♭', signature: '3 flats — B♭, E♭, A♭' },
  { name: 'B♭', signature: '2 flats — B♭, E♭' },
  { name: 'F', signature: '1 flat — B♭' },
];

export type CircleOfFifthsQuestion = {
  category: 'related-key' | 'key-signature' | 'chord-movement';
  prompt: string;
  instruction: string;
  answers: string[];
  correctAnswer: string;
};

export function createCircleOfFifthsQuestion(random: () => number = Math.random): CircleOfFifthsQuestion {
  const category = ['related-key', 'key-signature', 'chord-movement'] as const;
  const selectedCategory = category[randomIndex(category.length, random)];
  const keyIndex = randomIndex(CIRCLE_OF_FIFTHS.length, random);

  if (selectedCategory === 'related-key') return createRelatedKeyQuestion(keyIndex, random);
  if (selectedCategory === 'key-signature') return createKeySignatureQuestion(keyIndex, random);
  return createChordMovementQuestion(keyIndex, random);
}

function createRelatedKeyQuestion(keyIndex: number, random: () => number): CircleOfFifthsQuestion {
  const clockwise = random() < 0.5;
  const correctKey = keyAt(keyIndex + (clockwise ? 1 : -1));
  const direction = clockwise ? 'clockwise' : 'counterclockwise';
  return makeQuestion(
    'related-key',
    `From ${keyAt(keyIndex).name}, which key comes next ${direction} on the Circle of Fifths?`,
    'Move by a perfect fifth clockwise, or a perfect fourth counterclockwise.',
    correctKey.name,
    CIRCLE_OF_FIFTHS.map((key) => key.name),
    random,
  );
}

function createKeySignatureQuestion(keyIndex: number, random: () => number): CircleOfFifthsQuestion {
  const key = keyAt(keyIndex);
  return makeQuestion(
    'key-signature',
    `What is the key signature for ${key.name} major?`,
    'Name the accidentals in the key signature.',
    key.signature,
    CIRCLE_OF_FIFTHS.map((item) => item.signature),
    random,
  );
}

function createChordMovementQuestion(keyIndex: number, random: () => number): CircleOfFifthsQuestion {
  const tonic = keyAt(keyIndex);
  const dominant = keyAt(keyIndex + 1);
  return makeQuestion(
    'chord-movement',
    `In ${tonic.name} major, which chord does ${dominant.name} naturally resolve to?`,
    'A dominant chord resolves down a fifth to the tonic.',
    tonic.name,
    CIRCLE_OF_FIFTHS.map((key) => key.name),
    random,
  );
}

function makeQuestion(
  category: CircleOfFifthsQuestion['category'],
  prompt: string,
  instruction: string,
  correctAnswer: string,
  pool: readonly string[],
  random: () => number,
): CircleOfFifthsQuestion {
  const distractors = shuffle(pool.filter((answer) => answer !== correctAnswer), random).slice(0, 3);
  return { category, prompt, instruction, correctAnswer, answers: shuffle([correctAnswer, ...distractors], random) };
}

function keyAt(index: number): CircleKey {
  return CIRCLE_OF_FIFTHS[(index + CIRCLE_OF_FIFTHS.length) % CIRCLE_OF_FIFTHS.length];
}

function randomIndex(length: number, random: () => number) {
  return Math.floor(random() * length);
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1, random);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}
