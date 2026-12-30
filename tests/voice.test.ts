import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bestBritishVoice, deviceVoice } from '../src/lib/games/voice.ts';

const voice = (name: string, lang = 'en-GB') => ({ name, lang });
const best = (...names: string[]) => bestBritishVoice(names.map((name) => voice(name)))?.name;

test('the most natural British voice wins, whatever the order of the list', () => {
  assert.equal(best('Microsoft George', 'Google UK English Female', 'Microsoft Sonia Online (Natural)'), 'Microsoft Sonia Online (Natural)');
  assert.equal(best('Microsoft George', 'Google UK English Female'), 'Google UK English Female');
  assert.equal(best('Eddy (English (UK))', 'Daniel', 'Kate (Enhanced)'), 'Kate (Enhanced)');
});

test('robotic voices are the last resort and other accents are never British', () => {
  assert.equal(best('Grandpa (English (UK))', 'Daniel'), 'Daniel');
  assert.equal(best('eSpeak English'), 'eSpeak English');
  assert.equal(bestBritishVoice([voice('Microsoft Aria Online (Natural)', 'en-US')]), undefined);
  assert.equal(bestBritishVoice([voice('English United Kingdom', 'en_GB')])?.name, 'English United Kingdom');
});

test('only voices installed on the device are used, so no text is sent online', () => {
  const online = { name: 'Google UK English Female', lang: 'en-GB', localService: false };
  const british = { name: 'Microsoft George', lang: 'en-GB', localService: true };
  const american = { name: 'Microsoft David', lang: 'en-US', localService: true };
  assert.equal(deviceVoice([online, american, british])?.name, 'Microsoft George');
  assert.equal(deviceVoice([online, american])?.name, 'Microsoft David');
  assert.equal(deviceVoice([online]), undefined);
});
