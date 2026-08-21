import * as FileSystem from 'expo-file-system/legacy';

const SAMPLE_RATE = 22_050;
const DURATION_SECONDS = 0.58;

export async function getToneUri(midiNote: number) {
  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) throw new Error('Audio cache is unavailable.');

  const uri = `${cacheDirectory}tonewise-tone-${midiNote}.wav`;
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists) {
    await FileSystem.writeAsStringAsync(uri, createWavBase64(midiNote), {
      encoding: FileSystem.EncodingType.Base64,
    });
  }
  return uri;
}

function createWavBase64(midiNote: number) {
  const sampleCount = Math.floor(SAMPLE_RATE * DURATION_SECONDS);
  const bytes = new Uint8Array(44 + sampleCount * 2);
  const view = new DataView(bytes.buffer);
  writeAscii(bytes, 0, 'RIFF');
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeAscii(bytes, 8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(bytes, 36, 'data');
  view.setUint32(40, sampleCount * 2, true);

  const frequency = 440 * 2 ** ((midiNote - 69) / 12);
  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / SAMPLE_RATE;
    const envelope = Math.min(1, time / 0.02) * Math.exp(-2.2 * time);
    const sample = Math.sin(2 * Math.PI * frequency * time) * envelope * 0.42;
    view.setInt16(44 + index * 2, Math.round(sample * 32_767), true);
  }
  return toBase64(bytes);
}

function writeAscii(bytes: Uint8Array, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) bytes[offset + index] = value.charCodeAt(index);
}

function toBase64(bytes: Uint8Array) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let output = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = bytes[index + 1] ?? 0;
    const third = bytes[index + 2] ?? 0;
    const value = (first << 16) | (second << 8) | third;
    output += alphabet[(value >> 18) & 63] + alphabet[(value >> 12) & 63] + (index + 1 < bytes.length ? alphabet[(value >> 6) & 63] : '=') + (index + 2 < bytes.length ? alphabet[value & 63] : '=');
  }
  return output;
}
