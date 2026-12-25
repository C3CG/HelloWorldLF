import {
  BOARD_COLS,
  BOARD_ROWS,
  TETROMINO_COLORS,
} from './constants.js';

const BOARD_BG = '#090e1a';
const CELL_BG = '#0c1322';
const GRID_LINE = 'rgba(148, 163, 184, 0.08)';
const NEXT_CELL_SIZE = 20;

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function setupCanvasDpr(canvas, logicalWidth, logicalHeight) {
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = logicalWidth * dpr;
  canvas.height = logicalHeight * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export class TetrisRenderer {
  constructor(boardCanvas, nextCanvas, holdCanvas) {
    this.boardWidth = boardCanvas.width;
    this.boardHeight = boardCanvas.height;
    this.cellWidth = this.boardWidth / BOARD_COLS;
    this.cellHeight = this.boardHeight / BOARD_ROWS;

    this.nextWidth = nextCanvas.width;
    this.nextHeight = nextCanvas.height;
    this.holdWidth = holdCanvas.width;
    this.holdHeight = holdCanvas.height;

    this.boardCtx = setupCanvasDpr(boardCanvas, this.boardWidth, this.boardHeight);
    this.nextCtx = setupCanvasDpr(nextCanvas, this.nextWidth, this.nextHeight);
    this.holdCtx = setupCanvasDpr(holdCanvas, this.holdWidth, this.holdHeight);
  }

  _drawSolidCell(ctx, x, y, w, h, color) {
    const pad = 1;
    const bx = x + pad;
    const by = y + pad;
    const bw = w - pad * 2;
    const bh = h - pad * 2;

    ctx.fillStyle = color;
    ctx.fillRect(bx, by, bw, bh);

    // Subtle top highlight & bottom bevel for crisp block separation
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.fillRect(bx, by, bw, 2.5);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(bx, by + bh - 2.5, bw, 2.5);
  }

  _drawGhostCell(ctx, x, y, w, h, color) {
    const pad = 2;
    const bx = x + pad;
    const by = y + pad;
    const bw = w - pad * 2;
    const bh = h - pad * 2;

    ctx.save();
    ctx.fillStyle = hexToRgba(color, 0.14);
    ctx.fillRect(bx, by, bw, bh);

    ctx.strokeStyle = hexToRgba(color, 0.78);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.restore();
  }

  _renderBoard(snapshot) {
    const ctx = this.boardCtx;
    const cw = this.cellWidth;
    const ch = this.cellHeight;

    ctx.fillStyle = BOARD_BG;
    ctx.fillRect(0, 0, this.boardWidth, this.boardHeight);

    // Draw empty cells & subtle grid
    for (let r = 0; r < BOARD_ROWS; r += 1) {
      for (let c = 0; c < BOARD_COLS; c += 1) {
        const x = c * cw;
        const y = r * ch;
        ctx.fillStyle = CELL_BG;
        ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      }
    }

    ctx.strokeStyle = GRID_LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < BOARD_COLS; c += 1) {
      const x = c * cw + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.boardHeight);
    }
    for (let r = 1; r < BOARD_ROWS; r += 1) {
      const y = r * ch + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(this.boardWidth, y);
    }
    ctx.stroke();

    // Locked blocks
    for (let r = 0; r < BOARD_ROWS; r += 1) {
      for (let c = 0; c < BOARD_COLS; c += 1) {
        const cellType = snapshot.board[r][c];
        if (!cellType) continue;
        this._drawSolidCell(ctx, c * cw, r * ch, cw, ch, TETROMINO_COLORS[cellType]);
      }
    }

    // Ghost piece
    if (snapshot.ghostPiece) {
      const { type, matrix, row, col } = snapshot.ghostPiece;
      const color = TETROMINO_COLORS[type];
      for (let r = 0; r < matrix.length; r += 1) {
        for (let c = 0; c < matrix[r].length; c += 1) {
          if (!matrix[r][c]) continue;
          const boardRow = row + r;
          const boardCol = col + c;
          if (boardRow >= 0 && boardRow < BOARD_ROWS && boardCol >= 0 && boardCol < BOARD_COLS) {
            this._drawGhostCell(ctx, boardCol * cw, boardRow * ch, cw, ch, color);
          }
        }
      }
    }

    // Active piece
    if (snapshot.currentPiece) {
      const { type, matrix, row, col } = snapshot.currentPiece;
      const color = TETROMINO_COLORS[type];
      for (let r = 0; r < matrix.length; r += 1) {
        for (let c = 0; c < matrix[r].length; c += 1) {
          if (!matrix[r][c]) continue;
          const boardRow = row + r;
          const boardCol = col + c;
          if (boardRow >= 0 && boardRow < BOARD_ROWS && boardCol >= 0 && boardCol < BOARD_COLS) {
            this._drawSolidCell(ctx, boardCol * cw, boardRow * ch, cw, ch, color);
          }
        }
      }
    }
  }

  _renderPreview(ctx, width, height, piece) {
    ctx.clearRect(0, 0, width, height);

    if (!piece) return;

    const { type, matrix } = piece;
    const color = TETROMINO_COLORS[type];

    // Compute tight bounding box of filled cells for optical centering
    let minR = matrix.length;
    let maxR = -1;
    let minC = matrix[0].length;
    let maxC = -1;
    for (let r = 0; r < matrix.length; r += 1) {
      for (let c = 0; c < matrix[r].length; c += 1) {
        if (!matrix[r][c]) continue;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }
    }
    if (maxR < minR || maxC < minC) return;

    const pieceW = (maxC - minC + 1) * NEXT_CELL_SIZE;
    const pieceH = (maxR - minR + 1) * NEXT_CELL_SIZE;
    const offsetX = Math.floor((width - pieceW) / 2);
    const offsetY = Math.floor((height - pieceH) / 2);

    for (let r = minR; r <= maxR; r += 1) {
      for (let c = minC; c <= maxC; c += 1) {
        if (!matrix[r][c]) continue;
        const x = offsetX + (c - minC) * NEXT_CELL_SIZE;
        const y = offsetY + (r - minR) * NEXT_CELL_SIZE;
        this._drawSolidCell(ctx, x, y, NEXT_CELL_SIZE, NEXT_CELL_SIZE, color);
      }
    }
  }

  _renderNext(nextPiece) {
    this._renderPreview(this.nextCtx, this.nextWidth, this.nextHeight, nextPiece);
  }

  _renderHold(holdPiece) {
    this._renderPreview(this.holdCtx, this.holdWidth, this.holdHeight, holdPiece);
  }

  render(snapshot) {
    this._renderBoard(snapshot);
    this._renderNext(snapshot.nextPiece);
    this._renderHold(snapshot.holdPiece);
  }
}
