import { afterEach, describe, expect, test, vi } from 'vitest';
import { createBestStore } from './index';

const KEY = 'cat-a-pult:best';

// A storage stand-in backed by a map, optionally starting with one value.
function memoryStorage(initial?: string) {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(KEY, initial);
  return {
    items,
    getItem(key: string) {
      return items.has(key) ? (items.get(key) as string) : null;
    },
    setItem(key: string, value: string) {
      items.set(key, String(value));
    },
  };
}

// A storage stand-in that throws on every read and write, as a blocked browser does.
function throwingStorage() {
  return {
    getItem(): string | null {
      throw new Error('SecurityError: storage is blocked');
    },
    setItem(): void {
      throw new Error('QuotaExceededError: storage is blocked');
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('storage', () => {
  test('SCORE_02', () => {
    // writes the versioned format under the key and reads it back
    const storage = memoryStorage();
    createBestStore(storage).save(120);
    expect(JSON.parse(storage.items.get(KEY) as string)).toEqual({
      v: 1,
      best: 120,
    });
    expect(createBestStore(storage).load()).toBe(120);

    // keeps only a higher score
    const kept = memoryStorage('{"v":1,"best":100}');
    const store = createBestStore(kept);
    expect(store.load()).toBe(100);
    store.save(50);
    expect(JSON.parse(kept.items.get(KEY) as string)).toEqual({
      v: 1,
      best: 100,
    });
    expect(store.load()).toBe(100);
    store.save(150);
    expect(JSON.parse(kept.items.get(KEY) as string)).toEqual({
      v: 1,
      best: 150,
    });
    expect(store.load()).toBe(150);

    // missing, unreadable or foreign values load as 0
    const zeroValues: Array<[string, string | undefined]> = [
      ['missing', undefined],
      ['unreadable', '{"v":1,"best":'],
      ['plain number', '42'],
      ['other version', '{"v":2,"best":42}'],
      ['no version', '{"best":42}'],
      ['best not a number', '{"v":1,"best":"42"}'],
      ['best not an integer', '{"v":1,"best":4.5}'],
      ['json null', 'null'],
    ];
    for (const [name, value] of zeroValues) {
      expect(createBestStore(memoryStorage(value)).load(), name).toBe(0);
    }
  });

  test('SCORE_03', () => {
    // storage throwing on read and write: nothing throws, the best lasts in memory
    const blocked = createBestStore(throwingStorage());
    expect(() => blocked.load()).not.toThrow();
    expect(blocked.load()).toBe(0);
    expect(() => blocked.save(80)).not.toThrow();
    expect(blocked.load()).toBe(80);
    blocked.save(40);
    expect(blocked.load()).toBe(80);

    // storage missing in the browser
    vi.stubGlobal('localStorage', undefined);
    const missing = createBestStore();
    expect(missing.load()).toBe(0);
    expect(() => missing.save(60)).not.toThrow();
    expect(missing.load()).toBe(60);
    vi.unstubAllGlobals();

    // reaching localStorage itself throws (blocked by browser settings)
    const original = Object.getOwnPropertyDescriptor(
      globalThis,
      'localStorage',
    );
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: access denied');
      },
    });
    try {
      let denied: ReturnType<typeof createBestStore> | undefined;
      expect(() => {
        denied = createBestStore();
      }).not.toThrow();
      expect(denied?.load()).toBe(0);
      expect(() => denied?.save(30)).not.toThrow();
      expect(denied?.load()).toBe(30);
    } finally {
      if (original) Object.defineProperty(globalThis, 'localStorage', original);
      else Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });
});
