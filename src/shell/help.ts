import { controls } from '../input';

const RULES = [
  'Aim and shoot bubbles from the cannon.',
  'Bubbles bounce off the side walls.',
  'Three or more of a colour pop.',
  'Bubbles cut off from the top fall for a bonus.',
  'A new row arrives on a shrinking timer.',
  'The round ends when bubbles reach the dashed line. Your best is kept on this device.',
];

/** The help overlay: rules and controls, filled in once. */
export function createHelp(onClose: () => void) {
  const panel = document.getElementById('help-overlay');
  const rules = document.getElementById('help-rules');
  const keys = document.getElementById('help-controls');
  const close = document.getElementById('help-close');
  if (!panel || !rules || !keys || !close) throw new Error('missing help');
  for (const text of RULES) {
    const li = document.createElement('li');
    li.textContent = text;
    rules.append(li);
  }
  for (const c of controls) {
    const li = document.createElement('li');
    li.textContent = `${c.keys}: ${c.action}`;
    keys.append(li);
  }
  close.addEventListener('click', onClose);
  return {
    show(): void {
      panel.hidden = false;
      close.focus();
    },
    hide(): void {
      panel.hidden = true;
    },
  };
}
