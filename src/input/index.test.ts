import { afterEach, describe, expect, test } from 'vitest';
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
  function dispatch(
    type: string,
    x: number,
    y: number,
    buttons: number,
    pointerType = 'mouse',
  ) {
    const event = {
      type,
      clientX: x,
      clientY: y,
      pointerId: pointerType === 'mouse' ? 1 : 2,
      pointerType,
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
    touchDown: (x: number, y: number) =>
      dispatch('pointerdown', x, y, 1, 'touch'),
    touchMove: (x: number, y: number) =>
      dispatch('pointermove', x, y, 1, 'touch'),
    touchUp: (x: number, y: number) => dispatch('pointerup', x, y, 0, 'touch'),
    touchCancel: (x: number, y: number) =>
      dispatch('pointercancel', x, y, 0, 'touch'),
    // The click a browser sends after a tap.
    tapClick: (x: number, y: number) => dispatch('click', x, y, 0, 'touch'),
  };
}

// A stand-in element: a button, or the page body.
function standInElement(tagName: 'BUTTON' | 'BODY') {
  return {
    tagName,
    nodeName: tagName,
    closest(selector: string) {
      return tagName === 'BUTTON' && selector.toLowerCase().includes('button')
        ? this
        : null;
    },
  };
}

const KEY_CODES: Record<string, string> = {
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  ' ': 'Space',
  Enter: 'Enter',
  Escape: 'Escape',
  p: 'KeyP',
  P: 'KeyP',
};

// A stand-in document installed as globalThis.document; keys are dispatched on it.
const realDocument = globalThis.document;
function standInDocument() {
  const listeners = new Map<string, Set<Listener>>();
  const body = standInElement('BODY');
  const doc = {
    body,
    activeElement: body,
    addEventListener(type: string, listener: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
  };
  Object.defineProperty(globalThis, 'document', {
    value: doc,
    configurable: true,
    writable: true,
  });
  // Returns whether the event's default action was prevented.
  function dispatch(
    type: 'keydown' | 'keyup',
    key: string,
    options: { repeat?: boolean; target?: unknown } = {},
  ): boolean {
    let prevented = false;
    const target = options.target ?? body;
    const event = {
      type,
      key,
      code: KEY_CODES[key] ?? key,
      repeat: options.repeat ?? false,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: key === 'P',
      target,
      currentTarget: doc,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
      stopPropagation() {},
    };
    for (const listener of listeners.get(type) ?? []) listener(event);
    return prevented;
  }
  return {
    down: (key: string, options?: { repeat?: boolean; target?: unknown }) =>
      dispatch('keydown', key, options),
    up: (key: string, options?: { repeat?: boolean; target?: unknown }) =>
      dispatch('keyup', key, options),
  };
}

afterEach(() => {
  Object.defineProperty(globalThis, 'document', {
    value: realDocument,
    configurable: true,
    writable: true,
  });
});

function attach(canvas: HTMLCanvasElement): Command[] {
  const commands: Command[] = [];
  // Client coordinates are field coordinates here.
  attachInput(
    canvas,
    (x, y) => ({ x, y }),
    (c) => commands.push(c),
  );
  return commands;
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

  test('CTRL_02', () => {
    const keys = standInDocument();
    const { canvas } = standInCanvas();
    const commands = attach(canvas);
    const take = () => commands.splice(0);

    keys.down('ArrowLeft');
    expect(take()).toEqual([{ type: 'turn', dir: 1 }]);
    keys.up('ArrowLeft');
    expect(take()).toEqual([{ type: 'turn', dir: 0 }]);
    keys.down('ArrowRight');
    expect(take()).toEqual([{ type: 'turn', dir: -1 }]);
    keys.up('ArrowRight');
    expect(take()).toEqual([{ type: 'turn', dir: 0 }]);

    // Both held: the last pressed wins; releasing it falls back to the other.
    keys.down('ArrowLeft');
    keys.down('ArrowRight');
    expect(take().at(-1)).toEqual({ type: 'turn', dir: -1 });
    keys.up('ArrowRight');
    expect(take().at(-1)).toEqual({ type: 'turn', dir: 1 });
    keys.up('ArrowLeft');
    expect(take().at(-1)).toEqual({ type: 'turn', dir: 0 });

    // Space fires once per press; repeats are ignored.
    keys.down(' ');
    keys.down(' ', { repeat: true });
    keys.down(' ', { repeat: true });
    keys.up(' ');
    expect(take().filter((c) => c.type === 'fire')).toHaveLength(1);
    keys.down(' ');
    keys.up(' ');
    expect(take().filter((c) => c.type === 'fire')).toHaveLength(1);

    // Space and Enter aimed at a button are left to the button.
    const button = standInElement('BUTTON');
    for (const key of [' ', 'Enter']) {
      const preventedDown = keys.down(key, { target: button });
      const preventedUp = keys.up(key, { target: button });
      expect(take()).toEqual([]);
      expect(preventedDown).toBe(false);
      expect(preventedUp).toBe(false);
    }
  });

  test('CTRL_03', () => {
    const cx = config.CANNON_X;
    const cy = config.CANNON_Y;
    const start = { x: cx + 3, y: cy - 3 };
    const lift = { x: cx - 2, y: cy - 4 };

    // The angle a mouse at the lift point gives, as the reference.
    const reference = standInCanvas();
    const referenceCommands = attach(reference.canvas);
    reference.move(lift.x, lift.y);
    const liftAngle = aims(referenceCommands).at(-1) as number;
    expect(liftAngle).toBeDefined();

    const {
      canvas,
      click,
      touchDown,
      touchMove,
      touchUp,
      touchCancel,
      tapClick,
    } = standInCanvas();
    const commands = attach(canvas);
    const fires = () => commands.filter((c) => c.type === 'fire').length;

    // Down and drag aim without firing.
    touchDown(start.x, start.y);
    expect(aims(commands).length).toBeGreaterThan(0);
    expect(fires()).toBe(0);
    commands.length = 0;
    touchMove(lift.x, lift.y);
    expect(aims(commands).length).toBeGreaterThan(0);
    expect(fires()).toBe(0);

    // Lifting fires once, after an aim at the lift point; the click after it is ignored.
    commands.length = 0;
    touchUp(lift.x, lift.y);
    tapClick(lift.x, lift.y);
    const fireAt = commands.findIndex((c) => c.type === 'fire');
    expect(fireAt).toBeGreaterThanOrEqual(0);
    expect(fires()).toBe(1);
    const before = aims(commands.slice(0, fireAt));
    expect(before.length).toBeGreaterThan(0);
    expect(before.at(-1)).toBeCloseTo(liftAngle, 9);

    // A cancelled touch does not fire.
    commands.length = 0;
    touchDown(start.x, start.y);
    touchMove(lift.x, lift.y);
    touchCancel(lift.x, lift.y);
    expect(fires()).toBe(0);

    // After a touch, a mouse click fires again.
    touchDown(start.x, start.y);
    touchUp(start.x, start.y);
    tapClick(start.x, start.y);
    commands.length = 0;
    click(lift.x, lift.y);
    expect(fires()).toBe(1);
  });

  test('CTRL_04', () => {
    const keys = standInDocument();
    const { canvas } = standInCanvas();
    const commands = attach(canvas);
    for (const key of ['p', 'Escape']) {
      commands.length = 0;
      keys.down(key);
      keys.up(key);
      expect(commands).toEqual([{ type: 'pause' }]);
    }
  });
});
