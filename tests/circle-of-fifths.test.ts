import assert from 'node:assert/strict';
import test from 'node:test';

import { CIRCLE_OF_FIFTHS, createCircleOfFifthsQuestion } from '../lib/music/circle-of-fifths.ts';

const randomFrom = (...values: number[]) => {
  let position = 0;
  return () => values[position++ % values.length];
};

test('related-key drills follow the Circle of Fifths in both directions', () => {
  const clockwiseFromC = createCircleOfFifthsQuestion(randomFrom(0, 0, 0, 0));
  assert.equal(clockwiseFromC.category, 'related-key');
  assert.match(clockwiseFromC.prompt, /From C, which key comes next clockwise/);
  assert.equal(clockwiseFromC.correctAnswer, 'G');

  const counterclockwiseFromC = createCircleOfFifthsQuestion(randomFrom(0, 0, 0.9, 0));
  assert.match(counterclockwiseFromC.prompt, /counterclockwise/);
  assert.equal(counterclockwiseFromC.correctAnswer, 'F');
});

test('key-signature drills return the correct accidentals', () => {
  const dMajor = createCircleOfFifthsQuestion(randomFrom(0.4, 0.17, 0));
  assert.equal(dMajor.category, 'key-signature');
  assert.match(dMajor.prompt, /D major/);
  assert.equal(dMajor.correctAnswer, '2 sharps — F♯, C♯');
});

test('chord-movement drills resolve the dominant to the tonic', () => {
  const gMajor = createCircleOfFifthsQuestion(randomFrom(0.9, 0.09, 0));
  assert.equal(gMajor.category, 'chord-movement');
  assert.match(gMajor.prompt, /In G major, which chord does D naturally resolve to/);
  assert.equal(gMajor.correctAnswer, 'G');
});

test('every generated drill has four unique choices containing the answer', () => {
  for (let index = 0; index < 120; index += 1) {
    const question = createCircleOfFifthsQuestion();
    assert.equal(question.answers.length, 4);
    assert.equal(new Set(question.answers).size, 4);
    assert.ok(question.answers.includes(question.correctAnswer));
  }
  assert.equal(CIRCLE_OF_FIFTHS.length, 12);
});
