import test from 'node:test';
import assert from 'node:assert/strict';
import {
  timeToFrame,
  frameToTime,
  dbfsToNormalizedLevel,
  amplitudeToViseme,
  wordToVisemeSequence,
  generateLipSyncTrack,
  getActiveKeyAtFrame,
  formatExportData,
  VISEME_CHART,
} from './lipSyncEngine';

test('timeToFrame follows floor(time_seconds * fps) formula from Section 3 & 8', () => {
  assert.equal(timeToFrame(0.75, 24), 18);
  assert.equal(timeToFrame(0.0, 24), 0);
  assert.equal(timeToFrame(1.0, 24), 24);
  assert.equal(timeToFrame(1.0, 30), 30);
  assert.equal(timeToFrame(4.2, 24), 100);
});

test('frameToTime converts frame back to seconds accurately', () => {
  assert.equal(frameToTime(18, 24), 0.75);
  assert.equal(frameToTime(24, 24), 1.0);
  assert.equal(frameToTime(15, 30), 0.5);
});

test('dbfsToNormalizedLevel clamps and scales dBFS (-50..0) to 0..1', () => {
  assert.equal(dbfsToNormalizedLevel(-50), 0);
  assert.equal(dbfsToNormalizedLevel(0), 1);
  assert.equal(dbfsToNormalizedLevel(-25), 0.5);
  assert.equal(dbfsToNormalizedLevel(-80), 0);
});

test('amplitudeToViseme maps loudness thresholds accurately', () => {
  assert.equal(amplitudeToViseme(0.05), 'Rest');
  assert.equal(amplitudeToViseme(0.25), 'E');
  assert.equal(amplitudeToViseme(0.55), 'O');
  assert.equal(amplitudeToViseme(0.85), 'A/I');
});

test('wordToVisemeSequence maps English and Filipino words to Preston Blair shapes', () => {
  const mama = wordToVisemeSequence('mama', 'en');
  assert.ok(mama.includes('M/B/P'));
  assert.ok(mama.includes('A/I'));

  const kumusta = wordToVisemeSequence('Kumusta', 'fil');
  assert.equal(kumusta[0], 'U');
  assert.ok(kumusta.includes('M/B/P'));
});

test('generateLipSyncTrack creates timed keys and getActiveKeyAtFrame resolves active shape', () => {
  const waveform = [0.05, 0.45, 0.82, 0.65, 0.35, 0.75, 0.25, 0.05];
  const keys = generateLipSyncTrack({
    durationSec: 2.0,
    fps: 24,
    approach: 'phonetic',
    waveform,
    script: 'Hello! Kumusta ka? I am Kai.',
    language: 'fil',
  });

  assert.ok(keys.length >= 3, 'Should produce multiple timed viseme keys');
  assert.equal(keys[0].frame, 0);

  const midKey = getActiveKeyAtFrame(keys, 18);
  assert.ok(midKey.viseme in VISEME_CHART);
  assert.ok(midKey.frame <= 18);
});

test('formatExportData produces valid CSV, Rhubarb TSV, and Blender scripts', () => {
  const keys = generateLipSyncTrack({
    durationSec: 1.5,
    fps: 24,
    approach: 'phonetic',
    waveform: [0.1, 0.7, 0.5, 0.8, 0.1],
    script: 'Hello Kai',
  });

  const mockSession = {
    id: 'test-1',
    name: 'Hello Line - Kai',
    fileName: 'hello_line_kai.wav',
    createdAt: '2026-10-10',
    durationSec: 1.5,
    fps: 24 as const,
    approach: 'phonetic' as const,
    language: 'en' as const,
    script: 'Hello Kai',
    consentGranted: true,
    character: 'kai' as const,
    waveform: [0.1, 0.7, 0.5, 0.8, 0.1],
    keys,
  };

  const csv = formatExportData(mockSession, 'csv');
  assert.ok(csv.startsWith('Frame,Time (s),Preston Blair Shape,Rhubarb Code'));

  const rhubarb = formatExportData(mockSession, 'rhubarb');
  assert.ok(rhubarb.includes('\t'));

  const blender = formatExportData(mockSession, 'blender');
  assert.ok(blender.includes('import bpy'));
});
