import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');

function read(file: string): string {
  return readFileSync(join(ROOT, file), 'utf8');
}

// Relative link targets in a Markdown file (Markdown links and images, and
// src/href attributes), resolved against the file's folder, without anchor.
function relativeLinks(file: string): string[] {
  const text = read(file);
  const targets = [
    ...[...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map(
      (m) => m[1],
    ),
    ...[...text.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/^\s*\[[^\]]+\]:\s*(\S+)/gm)].map((m) => m[1]),
  ].filter((t): t is string => t !== undefined);
  return targets
    .filter((t) => !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith('#'))
    .map((t) => decodeURI(t.split('#')[0]?.split('?')[0] ?? ''))
    .filter((t) => t !== '')
    .map((t) => resolve(ROOT, dirname(file), t));
}

describe('docs', () => {
  test('DOC_01', () => {
    const { scripts } = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
    };
    const development = read('docs/DEVELOPMENT.md');
    expect(Object.keys(scripts).length).toBeGreaterThan(0);
    for (const name of Object.keys(scripts)) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const named = new RegExp(`npm (?:run )?${escaped}(?![\\w:-])`);
      expect(development, `script "${name}" in docs/DEVELOPMENT.md`).toMatch(
        named,
      );
    }
  });

  test('DOC_04', () => {
    const screenshot = join(ROOT, 'docs/screenshot.png');
    expect(existsSync(screenshot), 'docs/screenshot.png exists').toBe(true);
    expect(relativeLinks('README.md')).toContain(screenshot);
    for (const file of ['README.md', 'docs/DEVELOPMENT.md']) {
      for (const target of relativeLinks(file)) {
        expect(existsSync(target), `${file} links to ${target}`).toBe(true);
      }
    }
  });
});
