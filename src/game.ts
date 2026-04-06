export const ROWS = 6;
export const COLS = 7;

export const EMPTY = 0;
export const HUMAN = 1;
export const AI = 2;

export type Cell = typeof EMPTY | typeof HUMAN | typeof AI;

export type Board = Cell[][];

export function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(EMPTY));
}

export function cloneBoard(b: Board): Board {
  return b.map((row) => row.slice());
}

/** Row index from top (0) to bottom (ROWS-1). Returns -1 if column full. */
export function dropRow(board: Board, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === EMPTY) return r;
  }
  return -1;
}

export function legalColumns(board: Board): number[] {
  const out: number[] = [];
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === EMPTY) out.push(c);
  }
  return out;
}

/** Places disc; returns row from top (0) or -1 if illegal. */
export function applyMove(board: Board, col: number, player: Cell): number {
  const r = dropRow(board, col);
  if (r < 0) return -1;
  board[r][col] = player;
  return r;
}

export function undoMove(board: Board, col: number): void {
  for (let r = 0; r < ROWS; r++) {
    if (board[r][col] !== EMPTY) {
      board[r][col] = EMPTY;
      return;
    }
  }
}

function countDirection(
  board: Board,
  r: number,
  c: number,
  dr: number,
  dc: number,
  player: Cell
): number {
  let n = 0;
  let rr = r + dr;
  let cc = c + dc;
  while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && board[rr][cc] === player) {
    n++;
    rr += dr;
    cc += dc;
  }
  return n;
}

export function checkWinnerFrom(board: Board, r: number, c: number, player: Cell): boolean {
  const dirs: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of dirs) {
    const line =
      1 + countDirection(board, r, c, dr, dc, player) + countDirection(board, r, c, -dr, -dc, player);
    if (line >= 4) return true;
  }
  return false;
}

export function winner(board: Board): Cell {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c];
      if (cell !== EMPTY && checkWinnerFrom(board, r, c, cell)) return cell;
    }
  }
  return EMPTY;
}

export function isFull(board: Board): boolean {
  return board[0].every((cell) => cell !== EMPTY);
}

/** Four cells forming a winning line, or empty if no winner. */
export function getWinningCells(board: Board): { r: number; c: number }[] {
  const dirs: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c];
      if (cell === EMPTY) continue;
      for (const [dr, dc] of dirs) {
        const line: { r: number; c: number }[] = [{ r, c }];
        let rr = r + dr;
        let cc = c + dc;
        while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && board[rr][cc] === cell) {
          line.push({ r: rr, c: cc });
          rr += dr;
          cc += dc;
        }
        rr = r - dr;
        cc = c - dc;
        while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && board[rr][cc] === cell) {
          line.unshift({ r: rr, c: cc });
          rr -= dr;
          cc -= dc;
        }
        if (line.length >= 4) return line.slice(0, 4);
      }
    }
  }
  return [];
}

export function boardKey(board: Board, toMove: Cell): string {
  let s = "";
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      s += board[r][c];
    }
  }
  return s + toMove;
}
