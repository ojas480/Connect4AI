import { type Board, type Cell, ROWS, COLS } from "./game";
import { chooseAiMove, analyzeHumanMove, evaluatePosition, clearTT } from "./ai";

function rebuildBoard(flat: number[]): Board {
  const board: Board = [];
  for (let r = 0; r < ROWS; r++) {
    board.push(flat.slice(r * COLS, (r + 1) * COLS) as Cell[]);
  }
  return board;
}

self.onmessage = function (e: MessageEvent) {
  const msg = e.data;
  const board = rebuildBoard(msg.board);

  switch (msg.action) {
    case "chooseMove": {
      const { col, score } = chooseAiMove(board, msg.depth, msg.noise ?? 0);
      (self as unknown as Worker).postMessage({
        id: msg.id,
        action: "chooseMove",
        col,
        score,
      });
      break;
    }
    case "analyzeMove": {
      const analysis = analyzeHumanMove(board, msg.chosenCol, msg.depth);
      const result = analysis
        ? {
            ...analysis,
            scoresByCol: Array.from(analysis.scoresByCol.entries()),
          }
        : null;
      (self as unknown as Worker).postMessage({
        id: msg.id,
        action: "analyzeMove",
        analysis: result,
      });
      break;
    }
    case "evaluate": {
      const score = evaluatePosition(board);
      (self as unknown as Worker).postMessage({
        id: msg.id,
        action: "evaluate",
        score,
      });
      break;
    }
    case "clearTT": {
      clearTT();
      (self as unknown as Worker).postMessage({ id: msg.id, action: "clearTT" });
      break;
    }
  }
};
