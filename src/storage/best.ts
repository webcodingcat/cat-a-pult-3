export interface BestStore {
  load(): number;
  save(score: number): void;
}

type BestStorage = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'cat-a-pult:best';

function defaultStorage(): BestStorage | undefined {
  try {
    return globalThis.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

function parse(text: string | null): number {
  if (text === null) return 0;
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== 'object' || value === null) return 0;
    const { v, best } = value as { v?: unknown; best?: unknown };
    if (v !== 1 || typeof best !== 'number' || !Number.isInteger(best))
      return 0;
    return best >= 0 ? best : 0;
  } catch {
    return 0;
  }
}

export function createBestStore(storage?: BestStorage): BestStore {
  const target = storage ?? defaultStorage();
  let memory = 0;

  function load(): number {
    let stored = 0;
    try {
      stored = parse(target ? target.getItem(KEY) : null);
    } catch {
      stored = 0;
    }
    return Math.max(stored, memory);
  }

  return {
    load,
    save(score: number): void {
      if (!Number.isInteger(score) || score <= load()) return;
      memory = score;
      try {
        target?.setItem(KEY, JSON.stringify({ v: 1, best: score }));
      } catch {
        // the best stays in memory
      }
    },
  };
}
