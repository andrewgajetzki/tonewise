import assert from 'node:assert/strict';
import test from 'node:test';

import { createChordBuilderQuestion, hasBuiltChord } from '../lib/music/chord-builder.ts';

const randomFrom = (...values: number[]) => {
  let position = 0;
  return () => values[position++ % values.length];
};

test('builds D minor 7 with its chord tones', () => {
  const question = createChordBuilderQuestion(randomFrom(0.18, 0.9));
  assert.equal(question.chordName, 'D minor 7');
  assert.deepEqual(question.correctNotes, ['D', 'F', 'A', 'C']);
});

test('builds accidentals correctly from a natural root', () => {
  const question = createChordBuilderQuestion(randomFrom(0.3, 0));
  assert.equal(question.chordName, 'E major');
  assert.deepEqual(question.correctNotes, ['E', 'G♯', 'B']);
});

test('requires every and only chord tones to complete a chord', () => {
  const question = createChordBuilderQuestion(randomFrom(0.18, 0.9));
  assert.ok(hasBuiltChord(question, ['D', 'F', 'A', 'C']));
  assert.ok(!hasBuiltChord(question, ['D', 'F', 'A']));
  assert.ok(!hasBuiltChord(question, ['D', 'F', 'A', 'C♯']));
  assert.ok(!hasBuiltChord(question, ['D', 'F', 'A', 'C', 'E']));
});

test('generated chords use unique notes available to the player', () => {
  for (let index = 0; index < 100; index += 1) {
    const question = createChordBuilderQuestion();
    assert.equal(new Set(question.correctNotes).size, question.correctNotes.length);
    assert.ok(question.correctNotes.every((note) => question.availableNotes.includes(note)));
  }
});
