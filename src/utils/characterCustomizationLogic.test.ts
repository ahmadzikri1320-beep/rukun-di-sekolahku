import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SHIRT_COLOR_ID,
  loadSavedShirtColorId,
  resolveShirtColorOption,
  saveShirtColorId,
  SHIRT_COLOR_OPTIONS,
  SHIRT_COLOR_STORAGE_KEY,
} from './characterCustomizationLogic';

test('SHIRT_COLOR_OPTIONS includes default white and cheerful student options', () => {
  assert.equal(SHIRT_COLOR_OPTIONS[0].id, DEFAULT_SHIRT_COLOR_ID);
  assert.equal(SHIRT_COLOR_OPTIONS[0].hex, 0xffffff);
  assert.ok(SHIRT_COLOR_OPTIONS.length >= 6);
  const ids = new Set(SHIRT_COLOR_OPTIONS.map((o) => o.id));
  assert.equal(ids.size, SHIRT_COLOR_OPTIONS.length);
});

test('resolveShirtColorOption falls back to default on unknown id', () => {
  assert.equal(resolveShirtColorOption('biru').hex, SHIRT_COLOR_OPTIONS[1].hex);
  assert.equal(resolveShirtColorOption('unknown-color').id, DEFAULT_SHIRT_COLOR_ID);
  assert.equal(resolveShirtColorOption(null).id, DEFAULT_SHIRT_COLOR_ID);
});

test('loadSavedShirtColorId and saveShirtColorId round-trip safely', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };

  assert.equal(loadSavedShirtColorId(mockStorage), DEFAULT_SHIRT_COLOR_ID);
  saveShirtColorId('hijau', mockStorage);
  assert.equal(store.get(SHIRT_COLOR_STORAGE_KEY), 'hijau');
  assert.equal(loadSavedShirtColorId(mockStorage), 'hijau');

  store.set(SHIRT_COLOR_STORAGE_KEY, 'invalid-id');
  assert.equal(loadSavedShirtColorId(mockStorage), DEFAULT_SHIRT_COLOR_ID);
});
