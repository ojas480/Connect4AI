import { HUMAN, AI, type Cell } from "./game";
import type { MoveAnalysis } from "./ai";

type HistoryEntry =
  | { player: typeof HUMAN; col: number; row: number; analysis: MoveAnalysis | null }
  | { player: typeof AI; col: number; row: number };

function colLabel(c: number) {
  return String(c + 1);
}

export function renderPostGameReport(
  history: HistoryEntry[],
  winnerCell: Cell,
  avgAccuracy: number | null
): string {
  const humanMoves = history.filter(
    (e): e is Extract<HistoryEntry, { player: 1 }> => e.player === HUMAN
  );
  const analyzed = humanMoves.filter((e) => e.analysis != null);

  const counts = { best: 0, excellent: 0, good: 0, inaccuracy: 0, blunder: 0 };
  let worstMove: { index: number; entry: (typeof analyzed)[0] } | null = null;
  let worstAccuracy = 101;

  for (let i = 0; i < analyzed.length; i++) {
    const a = analyzed[i].analysis!;
    counts[a.classification]++;
    if (a.accuracyPercent < worstAccuracy) {
      worstAccuracy = a.accuracyPercent;
      worstMove = { index: i, entry: analyzed[i] };
    }
  }

  const resultLabel =
    winnerCell === HUMAN
      ? "You Won!"
      : winnerCell === AI
        ? "Computer Wins"
        : "Draw";
  const resultClass =
    winnerCell === HUMAN ? "result-win" : winnerCell === AI ? "result-loss" : "result-draw";

  const bars = analyzed
    .map((e, i) => {
      const a = e.analysis!;
      const pct = Math.max(2, a.accuracyPercent);
      return `
        <div class="acc-bar-row">
          <span class="acc-bar-label">Move ${i + 1}</span>
          <div class="acc-bar-track">
            <div class="acc-bar-fill ${a.classification}" style="width:${pct}%"></div>
          </div>
          <span class="acc-bar-val">${a.accuracyPercent.toFixed(0)}%</span>
        </div>`;
    })
    .join("");

  const worstCallout =
    worstMove && worstMove.entry.analysis && worstMove.entry.analysis.classification !== "best"
      ? `<div class="report-callout">
           <strong>Biggest mistake:</strong> Move ${worstMove.index + 1} (col ${colLabel(worstMove.entry.col)})
           — ${worstMove.entry.analysis.classification}
           ${worstMove.entry.analysis.bestCols.length > 0 ? `· Best was col ${worstMove.entry.analysis.bestCols.map(colLabel).join(", ")}` : ""}
         </div>`
      : "";

  return `
    <div class="report-card">
      <div class="report-result ${resultClass}">${resultLabel}</div>
      <div class="report-accuracy-big">
        <span class="report-acc-number">${avgAccuracy !== null ? avgAccuracy.toFixed(1) : "—"}%</span>
        <span class="report-acc-label">Overall Accuracy</span>
      </div>
      <div class="report-chart">${bars}</div>
      <div class="report-breakdown">
        <span class="breakdown-item best">● Best <strong>${counts.best}</strong></span>
        <span class="breakdown-item excellent">● Excellent <strong>${counts.excellent}</strong></span>
        <span class="breakdown-item good">● Good <strong>${counts.good}</strong></span>
        <span class="breakdown-item inaccuracy">● Inaccuracy <strong>${counts.inaccuracy}</strong></span>
        <span class="breakdown-item blunder">● Blunder <strong>${counts.blunder}</strong></span>
      </div>
      ${worstCallout}
      <div class="report-actions">
        <button type="button" class="primary" id="btn-review-game">Review Game</button>
        <button type="button" id="btn-new-from-report">New Game</button>
      </div>
    </div>
  `;
}
