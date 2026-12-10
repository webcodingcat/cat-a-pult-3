export type View = 'start' | 'round' | 'paused' | 'help' | 'over';

export interface Screen {
  view: View;
  /** Where Close leads while the view is 'help'. */
  back: 'start' | 'paused' | 'over';
}

export type ScreenAction =
  | 'play'
  | 'pause'
  | 'resume'
  | 'help'
  | 'close'
  | 'hidden'
  | 'gameOver'
  | 'restart';

export const initialScreen: Screen = { view: 'start', back: 'start' };

export function nextScreen(screen: Screen, action: ScreenAction): Screen {
  const { view, back } = screen;
  switch (action) {
    case 'play':
      return view === 'start' ? { view: 'round', back } : screen;
    case 'pause':
      if (view === 'round') return { view: 'paused', back };
      if (view === 'paused') return { view: 'round', back };
      if (view === 'help') return { view: back, back };
      return screen;
    case 'resume':
      return view === 'paused' ? { view: 'round', back } : screen;
    case 'help':
      if (view === 'round') return { view: 'help', back: 'paused' };
      if (view === 'start' || view === 'paused' || view === 'over') {
        return { view: 'help', back: view };
      }
      return screen;
    case 'close':
      return view === 'help' ? { view: back, back } : screen;
    case 'hidden':
      return view === 'round' ? { view: 'paused', back } : screen;
    case 'gameOver':
      return view === 'round' ? { view: 'over', back } : screen;
    case 'restart':
      return view === 'over' ? { view: 'round', back } : screen;
  }
}

export function statusOf(
  screen: Screen,
): 'Ready' | 'Playing' | 'Paused' | 'Game over' {
  const view = screen.view === 'help' ? screen.back : screen.view;
  switch (view) {
    case 'start':
      return 'Ready';
    case 'round':
      return 'Playing';
    case 'paused':
      return 'Paused';
    case 'over':
      return 'Game over';
  }
}
