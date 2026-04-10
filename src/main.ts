import "./style.css";
import {
  AI, HUMAN, EMPTY,
  type Board, type Cell,
  ROWS, COLS,
  createEmptyBoard, cloneBoard,
  applyMove, legalColumns,
  winner as getWinner, isFull,
  getWinningCells,
} from "./game";
import { WIN_SCORE, type MoveAnalysis } from "./ai";
import { renderPostGameReport } from "./review";

/* ─── Types ──────────────────────────────────────────── */

type Phase = "pick-first" | "playing" | "review";
type Difficulty = "beginner" | "intermediate" | "advanced" | "master";

type HistoryEntry =
  | { player: typeof HUMAN; col: number; row: number; analysis: MoveAnalysis | null }
  | { player: typeof AI; col: number; row: number };

interface Snapshot {
  board: Board;
  evalScore: number;
  entry?: HistoryEntry;
}

/* ─── Config ─────────────────────────────────────────── */

const DIFF: Record<Difficulty, { depth: number; noise: number; label: string; icon: string }> = {
  beginner:     { depth: 3, noise: 500, label: "Beginner",     icon: "🟢" },
  intermediate: { depth: 5, noise: 0,   label: "Intermediate", icon: "🟡" },
  advanced:     { depth: 8, noise: 0,   label: "Advanced",     icon: "🔴" },
  master:       { depth: 10, noise: 0,  label: "Master",       icon: "💀" },
};

const ANALYSIS_DEPTH = 12;

/* ─── State ──────────────────────────────────────────── */

const S = {
  phase: "pick-first" as Phase,
  board: createEmptyBoard(),
  current: HUMAN as Cell,
  humanFirst: true,
  diff: "advanced" as Difficulty,
  winning: [] as { r: number; c: number }[],
  history: [] as HistoryEntry[],
  snaps: [{ board: createEmptyBoard(), evalScore: 0 }] as Snapshot[],
  analyzing: false,
  aiThinking: false,
  lastAnalysis: null as MoveAnalysis | null,
  revIdx: -1,
  eval: 0,
  hoverCol: -1,
  lastDrop: null as { r: number; c: number } | null,
  showReport: false,
  undoStack: [] as { entries: HistoryEntry[]; snaps: Snapshot[] }[],
};

/* ─── Worker ─────────────────────────────────────────── */

const worker = new Worker(new URL("./ai-worker.ts", import.meta.url), { type: "module" });
let wid = 0;
const pend = new Map<number, (d: any) => void>();
worker.onmessage = (e: MessageEvent) => {
  const { id, ...rest } = e.data;
  pend.get(id)?.(rest);
  pend.delete(id);
};
function wCall(action: string, p: Record<string, unknown>): Promise<any> {
  return new Promise((res) => {
    const id = ++wid;
    pend.set(id, res);
    worker.postMessage({ id, action, ...p });
  });
}
function flat(b: Board): number[] { return b.flat(); }

/* ─── Utilities ──────────────────────────────────────── */

const CL = (c: number) => String(c + 1);
const fmtBest = (cols: number[]) => cols.length ? cols.map(CL).join(", ") : "—";

function evalPct(score: number): number {
  if (score >= WIN_SCORE) return 100;
  if (score <= -WIN_SCORE) return 0;
  return 100 / (1 + Math.exp(-score / 150));
}

function fmtEval(score: number): string {
  if (score >= WIN_SCORE) return "-M";
  if (score <= -WIN_SCORE) return "+M";
  
  // Invert the internal score so Human (Red, P1) is positive and AI (Gold, P2) is negative
  // This matches chess conventions where White (P1) is positive and Black (P2) is negative.
  const displayScore = -score / 100; 
  return (displayScore >= 0 ? "+" : "") + displayScore.toFixed(1);
}

function avgAcc(): number | null {
  const vals = S.history
    .filter((e): e is Extract<HistoryEntry, { player: 1 }> => e.player === HUMAN)
    .map((e) => e.analysis?.accuracyPercent)
    .filter((n): n is number => n != null);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

/* ─── DOM ────────────────────────────────────────────── */

const app = document.querySelector<HTMLDivElement>("#app")!;

/* ─── Render ─────────────────────────────────────────── */

function render() {
  const inReview = S.phase === "review" && S.revIdx >= 0 && !S.showReport;
  const snap = inReview ? S.snaps[S.revIdx] : null;
  const dBoard = snap ? snap.board : S.board;
  const dEval = snap ? snap.evalScore : S.eval;
  const w = getWinner(dBoard);
  const avg = avgAcc();

  let bestCols: number[] = [];
  let missedCol = -1;
  let revAnalysis: MoveAnalysis | null = null;

  if (inReview && snap?.entry?.player === HUMAN) {
    const he = snap.entry as Extract<HistoryEntry, { player: 1 }>;
    revAnalysis = he.analysis;
    if (he.analysis) {
      bestCols = he.analysis.bestCols;
      missedCol = he.analysis.bestCols.includes(he.col) ? -1 : he.col;
    }
  }

  const ep = evalPct(dEval);
  const el = fmtEval(dEval);
  const dc = DIFF[S.diff];

  app.innerHTML = `
    <div class="layout">
      <header>
        <h1>Connect 4 <span class="header-accent">vs AI</span></h1>
        <p>Chess.com-style move analysis · best-move highlights · post-game review</p>
      </header>

      <div class="board-wrap">
        ${S.phase === "pick-first" ? startScreenHTML() : gameAreaHTML(dBoard, w, ep, el, dc, inReview)}
      </div>

      <aside class="side">
        ${S.showReport ? reportPanelHTML(w, avg) : ""}

        <div class="accuracy-header">
          <div class="acc-box">
            <span class="acc-val">${avg === null ? "—" : avg.toFixed(1) + "%"}</span>
            <span class="acc-lbl">Accuracy</span>
          </div>
        </div>

        <div class="panel">
          <h3>Analysis</h3>
          <div class="last-analysis">
            ${revAnalysis ? analysisHTML(revAnalysis) : (S.lastAnalysis ? analysisHTML(S.lastAnalysis) : '<span class="muted">Play a move to see analysis.</span>')}
          </div>
        </div>

        <div class="panel" style="flex:1;min-height:0;">
          <h3>Moves</h3>
          <div class="move-list" id="move-list">
            ${S.history.length === 0 ? '<span class="muted">No moves yet.</span>' : S.history.map(historyLineHTML).join("")}
          </div>
        </div>

        <div class="engine-footer">
          <span>Engine · depth ${ANALYSIS_DEPTH}</span>
          <span class="eval-display">${fmtEval(snap ? snap.evalScore : S.eval)}</span>
        </div>
      </aside>
    </div>`;

  bind();
  if (S.phase !== "pick-first") mountBoard(dBoard, w, bestCols, missedCol);
}

/* ── Sub-templates ── */

function startScreenHTML(): string {
  const diffs = (Object.keys(DIFF) as Difficulty[]).map((k) => {
    const d = DIFF[k];
    return `<button type="button" class="diff-btn ${k === S.diff ? "active" : ""}" data-diff="${k}">
      <span class="diff-icon">${d.icon}</span><span>${d.label}</span>
    </button>`;
  }).join("");

  return `
    <div class="start-screen">
      <h2>New Game</h2>
      <div class="diff-select">${diffs}</div>
      <h3 class="first-label">Who plays first?</h3>
      <div class="start-buttons">
        <button type="button" class="primary" data-first="you">You (red)</button>
        <button type="button" data-first="ai">Computer (gold)</button>
      </div>
    </div>`;
}

function gameAreaHTML(
  _b: Board, w: Cell, ep: number, el: string,
  dc: { label: string; icon: string }, inReview: boolean
): string {
  const gameOver = S.phase === "review";
  const statusText = gameOver
    ? (w === HUMAN ? "You win!" : w === AI ? "Computer wins" : "Draw")
    : S.analyzing ? "Analyzing your move…"
    : S.aiThinking ? "Computer is thinking…"
    : "Your turn — pick a column";
  const statusCls = S.analyzing || S.aiThinking ? " thinking" : "";

  return `
    <div class="status-bar">
      <span class="status-pill${statusCls}">${statusText}</span>
      <span class="diff-badge">${dc.icon} ${dc.label}</span>
      ${inReview ? '<span class="review-badge">Review Mode</span>' : ""}
    </div>

    <div class="board-with-eval">
      <div class="eval-bar" id="eval-bar">
        <div class="eval-fill" style="height:${ep}%"></div>
        <div class="eval-label-wrap">
          <span class="eval-label ${ep > 50 ? "ai-side" : "human-side"}">${el}</span>
        </div>
        <span class="eval-edge-label top">AI</span>
        <span class="eval-edge-label bot">YOU</span>
      </div>
      <div class="board-container">
        <div class="player-profile ai-profile">
          <div class="avatar">🤖</div>
          <div class="name-info">
            <span class="name">AI Engine</span>
            <span class="rating">(${dc.label})</span>
          </div>
        </div>

        <div class="board-area">
          <div class="ghost-row" id="ghost-row">
            ${Array.from({ length: COLS }, (_, c) => `<div class="ghost-cell" data-col="${c}"></div>`).join("")}
          </div>
          <div class="board" id="board"></div>
        </div>

        <div class="player-profile human-profile">
          <div class="avatar">👤</div>
          <div class="name-info">
            <span class="name">You</span>
            <span class="rating">(Human)</span>
          </div>
        </div>
      </div>
    </div>

    <div class="nav-row">
      ${gameOver ? `
      <div class="nav-controls">
        <button type="button" id="nav-first" title="First move">⏮</button>
        <button type="button" id="nav-prev" title="Previous move">◀</button>
        <button type="button" id="nav-next" title="Next move">▶</button>
        <button type="button" id="nav-last" title="Last move">⏭</button>
      </div>` : `
      <div class="nav-controls">
        <button type="button" id="btn-undo" title="Undo last move" ${canUndo() ? '' : 'disabled'}>↩ Undo</button>
        <button type="button" id="btn-redo" title="Redo" ${S.undoStack.length ? '' : 'disabled'}>Redo ↪</button>
      </div>`}
      <div class="controls">
        <button type="button" id="btn-new">New Game</button>
        ${gameOver && !S.showReport ? '<button type="button" id="btn-show-report">Game Report</button>' : ""}
      </div>
    </div>`;
}

function reportPanelHTML(w: Cell, avg: number | null): string {
  return `<div class="panel report-panel">${renderPostGameReport(S.history, w, avg)}</div>`;
}

function analysisHTML(a: MoveAnalysis): string {
  const missed = a.bestCols.includes(a.chosenCol) || !a.bestCols.length
    ? ""
    : `<div class="missed">Best was col <strong>${fmtBest(a.bestCols)}</strong> (you played ${CL(a.chosenCol)}).</div>`;
  return `
    <div class="tag ${a.classification}">${a.classification}</div>
    <div><strong>${a.accuracyPercent.toFixed(1)} %</strong> accuracy · eval gap ${Math.round(a.evalLoss)}</div>
    ${missed}`;
}

function historyLineHTML(e: HistoryEntry, i: number): string {
  const n = i + 1;
  const isActive = S.phase === "review" && S.revIdx === i + 1;
  if (e.player === AI) {
    return `<div class="move-entry${isActive ? " active" : ""}" data-snap="${i + 1}">
      <div class="line1"><span>${n}. AI</span><span style="color:var(--text-muted)">col ${CL(e.col)}</span></div>
    </div>`;
  }
  const a = e.analysis;
  const cls = a?.classification ?? "good";
  const badge = a ? `<span class="move-badge ${cls}">${cls}</span>` : "";
  const acc = a ? a.accuracyPercent.toFixed(0) + "%" : "";
  const missed = a && !a.bestCols.includes(a.chosenCol) && a.bestCols.length
    ? `<div class="missed">Best: ${fmtBest(a.bestCols)}</div>` : "";
  return `
    <div class="move-entry ${cls}${isActive ? " active" : ""}" data-snap="${i + 1}">
      <div class="line1">
        <span>${n}. You · col ${CL(e.col)}</span>
        <span style="display:flex;align-items:center;gap:4px">${badge} ${acc ? `<span class="acc">${acc}</span>` : ""}</span>
      </div>
      ${missed}
    </div>`;
}

/* ─── Board Mount ────────────────────────────────────── */

function mountBoard(
  board: Board, w: Cell,
  bestCols: number[], missedCol: number
) {
  const el = document.getElementById("board");
  if (!el) return;

  const winSet = new Set(S.winning.map((p) => `${p.r},${p.c}`));
  const canClick =
    S.phase === "playing" && !S.analyzing && !S.aiThinking && S.current === HUMAN;
  const legal = legalColumns(board);
  const bestSet = new Set(bestCols);

  for (let c = 0; c < COLS; c++) {
    const col = document.createElement("div");
    let colCls = "col";
    if (canClick && legal.includes(c)) colCls += " interactive";
    if (bestSet.has(c)) colCls += " col-best";
    if (c === missedCol) colCls += " col-missed";
    col.className = colCls;

    for (let r = 0; r < ROWS; r++) {
      const cell = document.createElement("div");
      const v = board[r][c];
      let cls = "cell ";
      if (v === HUMAN) cls += "cell-human";
      else if (v === AI) cls += "cell-ai";
      else cls += "cell-empty";
      if (w !== EMPTY && winSet.has(`${r},${c}`)) cls += " cell-winning";
      if (S.lastDrop && S.lastDrop.r === r && S.lastDrop.c === c) {
        cls += " cell-drop";
        cell.style.setProperty("--drop-rows", String(r + 1));
      }
      cell.className = cls;
      cell.dataset.col = String(c);
      cell.dataset.row = String(r);
      col.appendChild(cell);
    }
    el.appendChild(col);
  }
}

/* ─── Events ─────────────────────────────────────────── */

function bind() {
  // Difficulty buttons
  app.querySelectorAll<HTMLButtonElement>("[data-diff]").forEach((btn) =>
    btn.addEventListener("click", () => {
      S.diff = btn.dataset.diff as Difficulty;
      render();
    })
  );

  // First player
  app.querySelectorAll<HTMLButtonElement>("[data-first]").forEach((btn) =>
    btn.addEventListener("click", () => {
      S.humanFirst = btn.dataset.first === "you";
      startGame();
    })
  );

  // New game
  document.getElementById("btn-new")?.addEventListener("click", () => {
    S.phase = "pick-first";
    reset();
    render();
  });

  document.getElementById("btn-new-from-report")?.addEventListener("click", () => {
    S.phase = "pick-first";
    reset();
    render();
  });

  document.getElementById("btn-show-report")?.addEventListener("click", () => {
    S.showReport = true;
    render();
  });

  document.getElementById("btn-review-game")?.addEventListener("click", () => {
    S.showReport = false;
    S.revIdx = 0;
    render();
  });

  // Navigation (review mode)
  document.getElementById("nav-first")?.addEventListener("click", () => nav(0));
  document.getElementById("nav-prev")?.addEventListener("click", () => nav(S.revIdx - 1));
  document.getElementById("nav-next")?.addEventListener("click", () => nav(S.revIdx + 1));
  document.getElementById("nav-last")?.addEventListener("click", () => nav(S.snaps.length - 1));

  // Undo / Redo (play mode)
  document.getElementById("btn-undo")?.addEventListener("click", undo);
  document.getElementById("btn-redo")?.addEventListener("click", redo);

  // Click move history entry
  app.querySelectorAll<HTMLDivElement>("[data-snap]").forEach((el) =>
    el.addEventListener("click", () => {
      const idx = Number(el.dataset.snap);
      if (!Number.isNaN(idx)) nav(idx);
    })
  );

  // Board clicks
  const boardEl = document.getElementById("board");
  if (boardEl) {
    boardEl.addEventListener("click", (ev) => {
      const t = (ev.target as HTMLElement).closest(".cell-empty");
      if (!t || !t.parentElement?.classList.contains("interactive")) return;
      const col = Number((t as HTMLElement).dataset.col);
      if (!Number.isNaN(col)) onHumanCol(col);
    });

    // Hover ghost
    boardEl.addEventListener("mousemove", (ev) => {
      const t = (ev.target as HTMLElement).closest("[data-col]");
      const c = t ? Number((t as HTMLElement).dataset.col) : -1;
      if (c !== S.hoverCol) {
        S.hoverCol = c;
        updateGhost();
      }
    });
    boardEl.addEventListener("mouseleave", () => {
      S.hoverCol = -1;
      updateGhost();
    });
  }
}

function updateGhost() {
  const row = document.getElementById("ghost-row");
  if (!row) return;
  const canClick =
    S.phase === "playing" && !S.analyzing && !S.aiThinking && S.current === HUMAN;
  const legal = legalColumns(S.board);
  row.querySelectorAll<HTMLDivElement>(".ghost-cell").forEach((cell) => {
    const c = Number(cell.dataset.col);
    const show = canClick && c === S.hoverCol && legal.includes(c);
    cell.classList.toggle("ghost-visible", show);
  });
}

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (S.phase === "playing" && !S.analyzing && !S.aiThinking && S.current === HUMAN) {
    if (e.key === "ArrowLeft" || e.key === "z") { e.preventDefault(); undo(); }
    if (e.key === "ArrowRight" || e.key === "y") { e.preventDefault(); redo(); }
    return;
  }
  if (S.phase !== "review") return;
  if (e.key === "ArrowLeft") { e.preventDefault(); nav(S.revIdx - 1); }
  if (e.key === "ArrowRight") { e.preventDefault(); nav(S.revIdx + 1); }
  if (e.key === "Home") { e.preventDefault(); nav(0); }
  if (e.key === "End") { e.preventDefault(); nav(S.snaps.length - 1); }
});

function nav(idx: number) {
  if (S.phase !== "review") return;
  S.showReport = false; // dismiss report and enter review mode
  S.revIdx = Math.max(0, Math.min(idx, S.snaps.length - 1));
  S.lastDrop = null;
  render();
}

/* ─── Undo / Redo ────────────────────────────────────── */

function canUndo(): boolean {
  if (S.phase !== "playing" || S.analyzing || S.aiThinking || S.current !== HUMAN) return false;
  // Need at least one human move to undo
  return S.history.some((e) => e.player === HUMAN);
}

function undo() {
  if (!canUndo()) return;

  // Pop moves back to the previous human-turn state:
  // Undo pairs of (human + AI response). If AI went first, also undo the lone AI opening.
  const undoneEntries: HistoryEntry[] = [];
  const undoneSnaps: Snapshot[] = [];

  // Pop last AI move (if exists)
  if (S.history.length > 0 && S.history[S.history.length - 1].player === AI) {
    undoneEntries.unshift(S.history.pop()!);
    undoneSnaps.unshift(S.snaps.pop()!);
  }
  // Pop last human move
  if (S.history.length > 0 && S.history[S.history.length - 1].player === HUMAN) {
    undoneEntries.unshift(S.history.pop()!);
    undoneSnaps.unshift(S.snaps.pop()!);
  }

  if (undoneEntries.length === 0) return;

  S.undoStack.push({ entries: undoneEntries, snaps: undoneSnaps });

  // Restore board from the last remaining snapshot
  const lastSnap = S.snaps[S.snaps.length - 1];
  S.board = cloneBoard(lastSnap.board);
  S.eval = lastSnap.evalScore;
  S.lastDrop = null;
  S.winning = [];
  S.current = HUMAN;

  // Update last analysis display
  const lastHuman = [...S.history].reverse().find((e) => e.player === HUMAN);
  S.lastAnalysis = lastHuman?.player === HUMAN ? lastHuman.analysis : null;

  render();
}

function redo() {
  if (S.phase !== "playing" || S.analyzing || S.aiThinking || S.undoStack.length === 0) return;

  const { entries, snaps } = S.undoStack.pop()!;
  for (let i = 0; i < entries.length; i++) {
    S.history.push(entries[i]);
    S.snaps.push(snaps[i]);
  }

  // Restore board from the last snapshot
  const lastSnap = S.snaps[S.snaps.length - 1];
  S.board = cloneBoard(lastSnap.board);
  S.eval = lastSnap.evalScore;
  S.lastDrop = null;
  S.current = HUMAN;

  // Update last analysis display
  const lastHuman = [...S.history].reverse().find((e) => e.player === HUMAN);
  S.lastAnalysis = lastHuman?.player === HUMAN ? lastHuman.analysis : null;

  render();
}

/* ─── Game Logic ─────────────────────────────────────── */

function reset() {
  S.board = createEmptyBoard();
  S.current = HUMAN;
  S.winning = [];
  S.history = [];
  S.snaps = [{ board: createEmptyBoard(), evalScore: 0 }];
  S.analyzing = false;
  S.aiThinking = false;
  S.lastAnalysis = null;
  S.revIdx = -1;
  S.eval = 0;
  S.hoverCol = -1;
  S.lastDrop = null;
  S.showReport = false;
  S.undoStack = [];
}

function startGame() {
  reset();
  S.current = S.humanFirst ? HUMAN : AI;
  S.phase = "playing";
  wCall("clearTT", { board: [] }); // clear transposition table for fresh game
  render();
  if (S.current === AI) doAiMove();
}

async function onHumanCol(col: number) {
  if (S.phase !== "playing" || S.current !== HUMAN || S.analyzing || S.aiThinking) return;
  if (!legalColumns(S.board).includes(col)) return;

  const before = cloneBoard(S.board);
  const row = applyMove(S.board, col, HUMAN);
  if (row < 0) return;

  S.lastDrop = { r: row, c: col };
  S.analyzing = true;
  render();

  const result = await wCall("analyzeMove", {
    board: flat(before),
    chosenCol: col,
    depth: ANALYSIS_DEPTH,
  });

  const analysis: MoveAnalysis | null = result.analysis
    ? { ...result.analysis, scoresByCol: new Map(result.analysis.scoresByCol) }
    : null;

  S.lastAnalysis = analysis;
  S.analyzing = false;

  const entry: HistoryEntry = { player: HUMAN, col, row, analysis };
  S.history.push(entry);
  S.undoStack = []; // new move clears redo history

  if (analysis) S.eval = analysis.chosenScore;
  S.snaps.push({ board: cloneBoard(S.board), evalScore: S.eval, entry });

  const w = getWinner(S.board);
  if (w === HUMAN) {
    S.winning = getWinningCells(S.board);
    endGame();
    return;
  }
  if (isFull(S.board)) { endGame(); return; }

  S.current = AI;
  S.lastDrop = null;
  render();
  doAiMove();
}

async function doAiMove() {
  S.aiThinking = true;
  render();

  const dc = DIFF[S.diff];
  const result = await wCall("chooseMove", {
    board: flat(S.board),
    depth: dc.depth,
    noise: dc.noise,
  });

  const col: number = result.col;
  const score: number = result.score;
  const row = applyMove(S.board, col, AI);
  if (row < 0) return;

  S.lastDrop = { r: row, c: col };
  S.aiThinking = false;
  S.eval = score;

  const entry: HistoryEntry = { player: AI, col, row };
  S.history.push(entry);
  S.snaps.push({ board: cloneBoard(S.board), evalScore: S.eval, entry });

  const w = getWinner(S.board);
  if (w === AI) {
    S.winning = getWinningCells(S.board);
    endGame();
    return;
  }
  if (isFull(S.board)) { endGame(); return; }

  S.current = HUMAN;
  S.lastDrop = null;
  render();
}

function endGame() {
  S.phase = "review";
  S.showReport = true;
  S.revIdx = S.snaps.length - 1;
  S.lastDrop = null;
  render();
}

/* ─── Init ───────────────────────────────────────────── */
render();
