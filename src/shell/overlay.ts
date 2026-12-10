/** The game-over overlay; looks its elements up by id in the page. */
export function createGameOverOverlay(onPlayAgain: () => void) {
  const get = (id: string) => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`missing #${id}`);
    return el;
  };
  const overlay = get('overlay');
  const score = get('over-score');
  const best = get('over-best');
  const newBest = get('new-best');
  get('play-again').addEventListener('click', onPlayAgain);

  return {
    show(finalScore: number, bestScore: number, isNewBest: boolean): void {
      score.textContent = String(finalScore);
      best.textContent = String(bestScore);
      newBest.hidden = !isNewBest;
      overlay.hidden = false;
      get('play-again').focus();
    },
    hide(): void {
      overlay.hidden = true;
    },
  };
}
