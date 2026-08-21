import { MODES } from './modes';

export type ModeEarQuestion = { rootMidi: number; modeId: string; answers: string[]; correctAnswer: string };

export function createModeEarQuestion(enabledModeIds = MODES.map((mode) => mode.id)): ModeEarQuestion {
  const available = MODES.filter((mode) => enabledModeIds.includes(mode.id));
  const mode = randomItem(available.length ? available : MODES);
  const distractors = shuffle(MODES.filter((item) => item.id !== mode.id)).slice(0, 3);
  return { rootMidi: 60 + Math.floor(Math.random() * 6), modeId: mode.id, answers: shuffle([mode.name, ...distractors.map((item) => item.name)]), correctAnswer: mode.name };
}

export function modeForId(id: string) {
  return MODES.find((mode) => mode.id === id);
}

function randomItem<T>(items: readonly T[]): T { return items[Math.floor(Math.random() * items.length)]; }
function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }
