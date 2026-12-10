import { describe, expect, test } from 'vitest';
import {
  initialScreen,
  nextScreen,
  type Screen,
  type ScreenAction,
  statusOf,
} from './views';

// Follows a list of actions from the start view.
function after(...actions: ScreenAction[]): Screen {
  return actions.reduce(nextScreen, initialScreen);
}

const START = after();
const ROUND = after('play');
const PAUSED = after('play', 'pause');
const OVER = after('play', 'gameOver');

describe('views', () => {
  test('CTRL_04', () => {
    // pause turns the round into the pause and back
    expect(START.view).toBe('start');
    expect(ROUND.view).toBe('round');
    expect(statusOf(ROUND)).toBe('Playing');
    expect(PAUSED.view).toBe('paused');
    expect(statusOf(PAUSED)).toBe('Paused');
    expect(nextScreen(PAUSED, 'pause').view).toBe('round');

    // resume returns to the round
    const resumed = nextScreen(PAUSED, 'resume');
    expect(resumed.view).toBe('round');
    expect(statusOf(resumed)).toBe('Playing');

    // pause on start and game over changes nothing
    expect(nextScreen(START, 'pause')).toEqual(START);
    expect(statusOf(nextScreen(START, 'pause'))).toBe('Ready');
    expect(nextScreen(OVER, 'pause')).toEqual(OVER);
    expect(statusOf(nextScreen(OVER, 'pause'))).toBe('Game over');
  });

  test('CTRL_05', () => {
    // hidden pauses a running round
    const hidden = nextScreen(ROUND, 'hidden');
    expect(hidden.view).toBe('paused');
    expect(statusOf(hidden)).toBe('Paused');

    // and changes nothing on start, pause, help and game over
    const helpFromPause = nextScreen(PAUSED, 'help');
    for (const screen of [START, PAUSED, helpFromPause, OVER]) {
      expect(nextScreen(screen, 'hidden')).toEqual(screen);
    }
  });

  test('UI_02', () => {
    // help from start, pause and game over shows help; close returns there
    for (const [from, status] of [
      [START, 'Ready'],
      [PAUSED, 'Paused'],
      [OVER, 'Game over'],
    ] as const) {
      const help = nextScreen(from, 'help');
      expect(help.view).toBe('help');
      expect(statusOf(help)).toBe(status);
      expect(nextScreen(help, 'close').view).toBe(from.view);
    }

    // help from the round leads back to the pause
    const helpFromRound = nextScreen(ROUND, 'help');
    expect(helpFromRound.view).toBe('help');
    expect(statusOf(helpFromRound)).toBe('Paused');
    expect(nextScreen(helpFromRound, 'close').view).toBe('paused');

    // pause in help closes it
    expect(nextScreen(nextScreen(START, 'help'), 'pause').view).toBe('start');
    expect(nextScreen(nextScreen(OVER, 'help'), 'pause').view).toBe('over');
    expect(nextScreen(helpFromRound, 'pause').view).toBe('paused');
  });
});
