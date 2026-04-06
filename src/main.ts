import "./style.css";
import {
  AI,
  HUMAN,
  EMPTY,
  type Board,
  type Cell,
  ROWS,
  COLS,
  createEmptyBoard,
  cloneBoard,
  applyMove,
  legalColumns,
  winner as getWinner,
  isFull,
  getWinningCells,
} from "./game";
import {
  chooseAiMove,
  analyzeHumanMove,
  DEFAULT_DEPTH,
  type MoveAnalysis,
} from "./ai";

type Phase = "pick-first" | "playing" | "over";

type HistoryEntry =
  | { player: typeof HUMAN; col: number; analysis: MoveAnalysis | null }
  | { player: typeof AI; col: number };

const app = document.querySelector<HTMLDivElement>("#app")!;

let phase: Phase = "pick-first";
let board: Board = createEmptyBoard();
let current: Cell = HUMAN;
let humanGoesFirst = true;
let winning: { r: number; c: number }[] = [];
let history: HistoryEntry[] = [];
let analyzing = false;
let lastHumanAnalysis: MoveAnalysis | null = null;

function colLabel(c: number): string {
  return String(c + 1);
}

function formatBestCols(cols: number[]): string {
  if (cols.length === 0) return "—";
  return cols.map(colLabel).join(", ");
}

function averageAccuracy(): number | null {
  const vals = history
    .filter((e): e is Extract<HistoryEntry, { player: 1 }> => e.player === HUMAN)
    .map((e) => e.analysis?.accuracyPercent)
    .filter((n): n is number => n !== undefined && n !== null);
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function render() {
  const avg = averageAccuracy();
  const w = getWinner(board);
  const done = w !== EMPTY || isFull(board);

  app.innerHTML = `
    <div class="layout">
      <header>
        <h1>Connect 4 vs AI</h1>
        <p>Pick who starts, then play. After each of your moves you get a Chess.com-style accuracy score and missed best moves (engine depth ${DEFAULT_DEPTH}).</p>
      </header>

      <div class="board-wrap">
        ${phase === "pick-first" ? `
        <div class="start-screen">
          <h2>Who plays first?</h2>
          <div class="start-buttons">
            <button type="button" class="primary" data-first="you">You (red)</button>
            <button type="button" data-first="ai">Computer (gold)</button>
          </div>
        </div>
        ` : `
        <div class="status-bar">
          ${done ? `
            <span class="status-pill">${w === HUMAN ? "You win" : w === AI ? "Computer wins" : "Draw"}</span>
          ` : analyzing ? `
            <span class="status-pill thinking">Analyzing your move…</span>
          ` : `
            <span class="status-pill">${current === HUMAN ? "Your turn — pick a column" : "Computer is thinking…"}</span>
          `}
        </div>
        <div class="board" id="board"></div>
        <div class="controls">
          <button type="button" id="btn-new">New game</button>
          <button type="button" id="btn-same" ${phase !== "playing" && phase !== "over" ? "disabled" : ""}>Same first player</button>
        </div>
        `}
      </div>

      <aside class="side">
        <div class="panel">
          <h3>Session accuracy</h3>
          <div class="summary-row">
            <span>Avg. move quality</span>
            <strong>${avg === null ? "—" : `${avg.toFixed(1)}%`}</strong>
          </div>
          <p class="depth-note">100% = engine best at depth ${DEFAULT_DEPTH}. Lower depth can miss some tactics.</p>
        </div>

        <div class="panel">
          <h3>Last move review</h3>
          <div class="last-analysis" id="last-review">
            ${lastHumanAnalysis ? renderLastReview(lastHumanAnalysis) : '<span class="muted">Play a move to see analysis.</span>'}
          </div>
        </div>

        <div class="panel">
          <h3>Move history</h3>
          <div class="move-list" id="move-list">
            ${history.length === 0 ? '<span class="muted">No moves yet.</span>' : history.map((e, i) => renderHistoryLine(e, i)).join("")}
          </div>
        </div>
      </aside>
    </div>
  `;

  bindEvents();
  if (phase !== "pick-first") {
    mountBoard(done, w);
  }
}

function renderLastReview(a: MoveAnalysis): string {
  const missed =
    a.bestCols.includes(a.chosenCol) || a.bestCols.length === 0
      ? ""
      : `<div class="missed">Best was column <strong>${formatBestCols(a.bestCols)}</strong> (you played ${colLabel(a.chosenCol)}).</div>`;
  return `
    <div class="tag ${a.classification}">${a.classification}</div>
    <div><strong>${a.accuracyPercent.toFixed(1)}%</strong> accuracy · eval gap ${Math.round(a.evalLoss)}</div>
    ${missed}
  `;
}

function renderHistoryLine(e: HistoryEntry, index: number): string {
  const n = index + 1;
  if (e.player === AI) {
    return `<div class="move-entry"><div class="line1"><span>${n}. AI</span><span>col ${colLabel(e.col)}</span></div></div>`;
  }
  const a = e.analysis;
  const cls = a?.classification ?? "good";
  const acc = a ? `${a.accuracyPercent.toFixed(0)}%` : "—";
  const missed =
    a && !a.bestCols.includes(a.chosenCol) && a.bestCols.length > 0
      ? `<div class="missed">Best: ${formatBestCols(a.bestCols)}</div>`
      : "";
  return `
    <div class="move-entry ${cls}">
      <div class="line1">
        <span>${n}. You</span>
        <span class="acc">${acc}</span>
      </div>
      <div class="line1" style="margin-top:2px;color:var(--muted);font-size:0.72rem;">
        <span>col ${colLabel(e.col)}</span>
      </div>
      ${missed}
    </div>
  `;
}

function mountBoard(done: boolean, w: Cell) {
  const el = document.getElementById("board");
  if (!el) return;

  const winSet = new Set(winning.map((p) => `${p.r},${p.c}`));
  const canClick = phase === "playing" && !done && current === HUMAN && !analyzing;

  for (let c = 0; c < COLS; c++) {
    const col = document.createElement("div");
    col.className = "col" + (canClick && legalColumns(board).includes(c) ? " interactive" : "");

    for (let r = 0; r < ROWS; r++) {
      const cell = document.createElement("div");
      const v = board[r][c];
      let cls = "cell ";
      if (v === HUMAN) cls += "cell-human";
      else if (v === AI) cls += "cell-ai";
      else cls += "cell-empty";
      if (w !== EMPTY && winSet.has(`${r},${c}`)) cls += " cell-winning";
      cell.className = cls;
      cell.dataset.col = String(c);
      cell.dataset.row = String(r);
      col.appendChild(cell);
    }
    el.appendChild(col);
  }
}

function bindEvents() {
  app.querySelectorAll("[data-first]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = (btn as HTMLButtonElement).dataset.first;
      humanGoesFirst = v === "you";
      startGame();
    });
  });

  document.getElementById("btn-new")?.addEventListener("click", () => {
    phase = "pick-first";
    resetBoardState();
    render();
  });

  document.getElementById("btn-same")?.addEventListener("click", () => {
    startGame();
  });

  const boardEl = document.getElementById("board");
  if (!boardEl) return;

  boardEl.addEventListener("click", (ev) => {
    const t = (ev.target as HTMLElement).closest(".cell-empty");
    if (!t || !t.parentElement?.classList.contains("interactive")) return;
    const col = Number((t as HTMLElement).dataset.col);
    if (Number.isNaN(col)) return;
    onHumanColumn(col);
  });
}

function resetBoardState() {
  board = createEmptyBoard();
  current = HUMAN;
  winning = [];
  history = [];
  lastHumanAnalysis = null;
  analyzing = false;
}

function startGame() {
  resetBoardState();
  current = humanGoesFirst ? HUMAN : AI;
  phase = "playing";
  render();
  if (current === AI) {
    queueAiMove();
  }
}

function onHumanColumn(col: number) {
  if (phase !== "playing" || current !== HUMAN || analyzing) return;
  if (!legalColumns(board).includes(col)) return;

  const before = cloneBoard(board);
  const row = applyMove(board, col, HUMAN);
  if (row < 0) return;

  analyzing = true;
  render();

  const w = getWinner(board);

  window.setTimeout(() => {
    const analysis = analyzeHumanMove(before, col, DEFAULT_DEPTH);
    lastHumanAnalysis = analysis;
    history.push({ player: HUMAN, col, analysis });
    analyzing = false;

    if (w === HUMAN) {
      winning = getWinningCells(board);
      phase = "over";
      render();
      return;
    }
    if (isFull(board)) {
      phase = "over";
      render();
      return;
    }

    current = AI;
    render();
    queueAiMove();
  }, 0);
}

function queueAiMove() {
  window.setTimeout(() => {
    if (phase !== "playing" || current !== AI) return;
    render();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (phase !== "playing" || current !== AI) return;
        const col = chooseAiMove(board, DEFAULT_DEPTH);
        const row = applyMove(board, col, AI);
        if (row < 0) return;

        history.push({ player: AI, col });

        const w = getWinner(board);
        if (w === AI) {
          winning = getWinningCells(board);
          phase = "over";
          render();
          return;
        }
        if (isFull(board)) {
          phase = "over";
          render();
          return;
        }

        current = HUMAN;
        render();
      });
    });
  }, 200);
}

render();
