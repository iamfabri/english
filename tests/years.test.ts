import assert from 'node:assert/strict';
import { test } from 'node:test';
import { copyrightYears } from '../src/lib/years.ts';

test('shows one year at first and a range later', () => {
  assert.equal(copyrightYears(2026, 2026), '2026');
  assert.equal(copyrightYears(2026, 2027), '2026–2027');
});

test('ignores a visitor clock set in the past', () => {
  assert.equal(copyrightYears(2026, 2000), '2026');
});
