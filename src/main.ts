import { startGame } from './shell/game';

const canvas = document.querySelector<HTMLCanvasElement>('#field');
if (canvas) startGame(canvas);
