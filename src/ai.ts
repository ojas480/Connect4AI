import {
  AI,
  HUMAN,
  type Board,
  ROWS,
  COLS,
  applyMove,
  undoMove,
  legalColumns,
  isFull,
  checkWinnerFrom,
  cloneBoard,
  boardKey,
} from "./game";

export const WIN_SCORE = 1_000_000;

/** Full-ply search depth (each ply = one move). */
export const DEFAULT_DEPTH = 10;

/* ─── Transposition Table ────────────────────────────── */

interface TTEntry {
  score: number;
  depth: number;
  flag: "exact" | "lower" | "upper";
}

const tt = new Map<string, TTEntry>();

export function clearTT(): void {
  tt.clear();
}

const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];

function sortColumns(cols: number[]): number[] {
  return [...cols].sort((a, b) => COLUMN_ORDER.indexOf(a) - COLUMN_ORDER.indexOf(b));
}

function scoreWindow(aiCount: number, humanCount: number): number {
  if (aiCount > 0 && humanCount > 0) return 0;
  if (aiCount === 4) return 100_000;
  if (humanCount === 4) return -100_000;
  if (aiCount === 3) return 50;
  if (humanCount === 3) return -50;
  if (aiCount === 2) return 8;
  if (humanCount === 2) return -8;
  if (aiCount === 1) return 2;
  if (humanCount === 1) return -2;
  return 0;
}

export function evaluatePosition(board: Board): number {
  let score = 0;
  for (let c = 0; c < COLS; c++) {
    const centerDist = Math.abs(3 - c);
    for (let r = 0; r < ROWS; r++) {
      if (board[r][c] === AI) score += 3 - centerDist;
      else if (board[r][c] === HUMAN) score -= 3 - centerDist;
    }
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS - 3; c++) {
      let a = 0;
      let h = 0;
      for (let k = 0; k < 4; k++) {
        const cell = board[r][c + k];
        if (cell === AI) a++;
        else if (cell === HUMAN) h++;
      }
      score += scoreWindow(a, h);
    }
  }

  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS - 3; r++) {
      let a = 0;
      let h = 0;
      for (let k = 0; k < 4; k++) {
        const cell = board[r + k][c];
        if (cell === AI) a++;
        else if (cell === HUMAN) h++;
      }
      score += scoreWindow(a, h);
    }
  }

  for (let r = 0; r < ROWS - 3; r++) {
    for (let c = 0; c < COLS - 3; c++) {
      let a = 0;
      let h = 0;
      for (let k = 0; k < 4; k++) {
        const cell = board[r + k][c + k];
        if (cell === AI) a++;
        else if (cell === HUMAN) h++;
      }
      score += scoreWindow(a, h);
    }
  }

  for (let r = 0; r < ROWS - 3; r++) {
    for (let c = 3; c < COLS; c++) {
      let a = 0;
      let h = 0;
      for (let k = 0; k < 4; k++) {
        const cell = board[r + k][c - k];
        if (cell === AI) a++;
        else if (cell === HUMAN) h++;
      }
      score += scoreWindow(a, h);
    }
  }

  return score;
}

/** Score from AI's perspective: higher = better for AI. */
function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizingForAi: boolean
): number {
  /* ── TT probe ── */
  const key = boardKey(board, maximizingForAi ? AI : HUMAN);
  const hit = tt.get(key);
  if (hit && hit.depth >= depth) {
    if (hit.flag === "exact") return hit.score;
    if (hit.flag === "lower") alpha = Math.max(alpha, hit.score);
    if (hit.flag === "upper") beta = Math.min(beta, hit.score);
    if (alpha >= beta) return hit.score;
  }

  if (isFull(board)) return 0;
  if (depth === 0) return evaluatePosition(board);

  const alphaOrig = alpha;
  const betaOrig = beta;
  const cols = sortColumns(legalColumns(board));
  let best: number;

  if (maximizingForAi) {
    best = -Infinity;
    for (const col of cols) {
      const row = applyMove(board, col, AI);
      if (row < 0) continue;
      let childScore: number;
      if (checkWinnerFrom(board, row, col, AI)) {
        childScore = WIN_SCORE + (depth - 1);
      } else {
        childScore = minimax(board, depth - 1, alpha, beta, false);
      }
      undoMove(board, col);
      best = Math.max(best, childScore);
      alpha = Math.max(alpha, childScore);
      if (beta <= alpha) break;
    }
  } else {
    best = Infinity;
    for (const col of cols) {
      const row = applyMove(board, col, HUMAN);
      if (row < 0) continue;
      let childScore: number;
      if (checkWinnerFrom(board, row, col, HUMAN)) {
        childScore = -WIN_SCORE - (depth - 1);
      } else {
        childScore = minimax(board, depth - 1, alpha, beta, true);
      }
      undoMove(board, col);
      best = Math.min(best, childScore);
      beta = Math.min(beta, childScore);
      if (beta <= alpha) break;
    }
  }

  /* ── TT store ── */
  let flag: TTEntry["flag"];
  if (best <= alphaOrig) flag = "upper";
  else if (best >= betaOrig) flag = "lower";
  else flag = "exact";
  tt.set(key, { score: best, depth, flag });

  return best;
}

function gaussianRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function chooseAiMove(
  board: Board,
  depth = DEFAULT_DEPTH,
  noise = 0
): { col: number; score: number } {
  const cols = sortColumns(legalColumns(board));
  const results: { col: number; score: number }[] = [];
  for (const col of cols) {
    const row = applyMove(board, col, AI);
    if (row < 0) continue;
    let score: number;
    if (checkWinnerFrom(board, row, col, AI)) {
      score = WIN_SCORE + depth;
    } else {
      score = minimax(board, depth - 1, -Infinity, Infinity, false);
    }
    undoMove(board, col);
    if (noise > 0 && Math.abs(score) < WIN_SCORE) {
      score += gaussianRandom() * noise;
    }
    results.push({ col, score });
  }
  let best = results[0] ?? { col: 3, score: 0 };
  for (const r of results) {
    if (r.score > best.score) best = r;
  }
  return best;
}

export type MoveAnalysis = {
  chosenCol: number;
  /** AI-utility after your move (lower is usually better for you). */
  scoresByCol: Map<number, number>;
  bestCols: number[];
  bestScore: number;
  chosenScore: number;
  /** How much worse your move was vs best (AI perspective); 0 = optimal among searched moves. */
  evalLoss: number;
  /** 0–100, higher = closer to engine best move at this depth. */
  accuracyPercent: number;
  classification: "best" | "excellent" | "good" | "inaccuracy" | "blunder";
};

/**
 * From a position where it is HUMAN to move, score each legal column (AI utility after the move and best replies).
 */
export function analyzeHumanPosition(board: Board, depth = DEFAULT_DEPTH): Map<number, number> {
  const cols = legalColumns(board);
  const scores = new Map<number, number>();
  for (const col of cols) {
    const row = applyMove(board, col, HUMAN);
    if (row < 0) continue;
    let s: number;
    if (checkWinnerFrom(board, row, col, HUMAN)) {
      s = -WIN_SCORE - depth;
    } else {
      s = minimax(board, depth - 1, -Infinity, Infinity, true);
    }
    undoMove(board, col);
    scores.set(col, s);
  }
  return scores;
}

function classifyMove(evalLoss: number, accuracy: number): MoveAnalysis["classification"] {
  if (evalLoss <= 0) return "best";
  if (accuracy >= 85) return "excellent";
  if (accuracy >= 60) return "good";
  if (accuracy >= 30) return "inaccuracy";
  return "blunder";
}

/**
 * Human wants to minimize AI score (second player optimizes from their view).
 */
export function analyzeHumanMove(
  boardBefore: Board,
  chosenCol: number,
  depth = DEFAULT_DEPTH
): MoveAnalysis | null {
  const cols = legalColumns(boardBefore);
  if (!cols.includes(chosenCol)) return null;

  const scoresByCol = analyzeHumanPosition(cloneBoard(boardBefore), depth);
  let bestScore = Infinity;
  for (const c of cols) {
    const v = scoresByCol.get(c);
    if (v !== undefined && v < bestScore) bestScore = v;
  }
  const chosenScore = scoresByCol.get(chosenCol) ?? bestScore;
  const evalLoss = Math.max(0, chosenScore - bestScore);
  const bestCols = cols.filter((c) => scoresByCol.get(c) === bestScore);

  const scale = 150;
  const accuracyPercent = Math.max(0, Math.min(100, 100 * Math.exp(-evalLoss / scale)));

  return {
    chosenCol,
    scoresByCol,
    bestCols,
    bestScore,
    chosenScore,
    evalLoss,
    accuracyPercent,
    classification: classifyMove(evalLoss, accuracyPercent),
  };
}
