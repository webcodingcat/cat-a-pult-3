import { describe, expect, test } from 'vitest';
import { config } from '../core/index';
import { attachInput, type Command } from './index';

type Listener = (event: unknown) => void;

// A stand-in canvas that keeps its listeners and lets the test dispatch events.
function standInCanvas() {
  const listeners = new Map<string, Set<Listener>>();
  const canvas = {
    addEventListener(type: string, listener: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
    setPointerCapture() {},
    releasePointerCapture() {},
    hasPointerCapture() {
      return false;
    },
  };
  function dispatch(type: string, x: number, y: number, buttons: number) {
    const event = {
      type,
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
      button: 0,
      buttons,
      target: canvas,
      currentTarget: canvas,
      preventDefault() {},
      stopPropagation() {},
    };
    for (const listener of listeners.get(type) ?? []) listener(event);
  }
  return {
    canvas: canvas as unknown as HTMLCanvasElement,
    move: (x: number, y: number) => dispatch('pointermove', x, y, 0),
    click: (x: number, y: number) => {
      dispatch('pointerdown', x, y, 1);
      dispatch('pointerup', x, y, 0);
      dispatch('click', x, y, 0);
    },
  };
}

function aims(commands: Command[]): number[] {
  return commands.flatMap((c) => (c.type === 'aim' ? [c.angle] : []));
}

describe('attachInput', () => {
  test('CTRL_01', () => {
    const { canvas, move, click } = standInCanvas();
    const commands: Command[] = [];
    // Client coordinates are field coordinates here.
    attachInput(
      canvas,
      (x, y) => ({ x, y }),
      (c) => commands.push(c),
    );
    const cx = config.CANNON_X;
    const cy = config.CANNON_Y;
    const upLeft = { x: cx - 3, y: cy - 3 };
    const upRight = { x: cx + 3, y: cy - 3 };
    const belowLeft = { x: cx - 3, y: cy + 0.5 };
    const belowRight = { x: cx + 3, y: cy + 0.5 };

    for (const [point, check] of [
      [upLeft, (a: number) => expect(a).toBeGreaterThan(Math.PI / 2)],
      [upRight, (a: number) => expect(a).toBeLessThan(Math.PI / 2)],
      [belowLeft, (a: number) => expect(a).toBeCloseTo(config.AIM_MAX, 9)],
      [belowRight, (a: number) => expect(a).toBeCloseTo(config.AIM_MIN, 9)],
    ] as const) {
      commands.length = 0;
      move(point.x, point.y);
      expect(commands.some((c) => c.type === 'fire')).toBe(false);
      const moved = aims(commands);
      expect(moved.length).toBeGreaterThan(0);
      check(moved.at(-1) as number);

      commands.length = 0;
      click(point.x, point.y);
      const fires = commands.flatMap((c, i) => (c.type === 'fire' ? [i] : []));
      expect(fires).toHaveLength(1);
      const before = aims(commands.slice(0, fires[0]));
      expect(before.length).toBeGreaterThan(0);
      check(before.at(-1) as number);
    }
  });
});
