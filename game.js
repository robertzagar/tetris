const canvas = document.getElementById('playfield');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const levelDisplay = document.getElementById('level');
const linesDisplay = document.getElementById('lines');
const highScoreDisplay = document.getElementById('highScore');
const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');
const rotateBtn = document.getElementById('rotate');
const leftBtn = document.getElementById('left');
const rightBtn = document.getElementById('right');
const dropBtn = document.getElementById('drop');
const pauseBtn = document.getElementById('pause');
const restartBtn = document.getElementById('restart');

let gameLoop;
let score = 0;
let level = 1;
let linesCleared = 0;
let highScore = parseInt(localStorage.getItem('tetrisHighScore')) || 0;
let gameOver = false;

// Game state
let grid = [];
let currentPiece = null;
let nextPiece = null;
let ghostY = 0;

// Constants
const BLOCK_SIZE = 24;
const GRID_WIDTH = 10;
const GRID_HEIGHT = 20;
const TETROMINOES = [
  { shape: [[1,1,1,1]], color: '#00FFFF' }, // I
  { shape: [[1,1],[1,1]], color: '#00FF00' }, // O
  { shape: [[0,1,0],[1,1,1]], color: '#FF7F00' }, // T
  { shape: [[1,1,0],[0,1,1]], color: '#FF0000' }, // Z
  { shape: [[0,1,1],[1,1,0]], color: '#0000FF' }, // S
  { shape: [[1,0,0],[1,1,1]], color: '#800080' }, // J
  { shape: [[0,0,1],[1,1,1]], color: '#FFFF00' }  // L
];

function initGameState() {
  grid = Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(0));
  nextPiece = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
  spawnNewPiece();
  score = 0;
  level = 1;
  linesCleared = 0;
  gameOver = false;
  updateHUD();
}

function spawnNewPiece() {
  currentPiece = { ...nextPiece, 
    x: Math.floor(GRID_WIDTH/2) - Math.floor(nextPiece.shape[0].length/2), 
    y: 0 
  };
  nextPiece = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
  ghostY = calculateGhostY(currentPiece);
  drawNextPiece();
}

function calculateGhostY(piece) {
  let y = piece.y;
  while (!checkCollision(piece, 0, y - piece.y + 1)) {
    y++;
  }
  return y;
}

function updateHUD() {
  scoreDisplay.textContent = score;
  levelDisplay.textContent = level;
  linesDisplay.textContent = linesCleared;
  if (score > highScore) { highScore = score; localStorage.setItem('tetrisHighScore', highScore); }
  if (highScoreDisplay) highScoreDisplay.textContent = highScore;
  drawNextPiece();
}

function drawNextPiece() {
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!nextPiece) return;
  const sz = 12, ox = Math.floor((nextCanvas.width - nextPiece.shape.length * sz) / 2), oy = Math.floor((nextCanvas.height - nextPiece.shape.length * sz) / 2);
  for (let row = 0; row < nextPiece.shape.length; row++) {
    for (let col = 0; col < nextPiece.shape[row].length; col++) {
      if (nextPiece.shape[row][col] !== 0) {
        nextCtx.fillStyle = nextPiece.color;
        nextCtx.fillRect(ox + col * sz + 1, oy + row * sz + 1, sz - 2, sz - 2);
      }
    }
  }
}

function startGame() {
  initGameState();
  gameLoop = requestAnimationFrame(update);
}

let lastDrop = 0;
let paused = false;
function update(now = performance.now()) {
  if (paused) return;
  if (now - lastDrop < Math.max(100, 700 - (level - 1) * 50)) { render(); requestAnimationFrame(update); return; }
  lastDrop = now;
  if (gameOver) return;
  
  // Move down
  if (!checkCollision(currentPiece, 0, 1)) {
    currentPiece.y++;
    ghostY = calculateGhostY(currentPiece);
  } else {
    lockPiece();
    clearLines();
    spawnNewPiece();
    
    if (checkCollision(currentPiece)) {
      gameOver = true;
      showGameOver();
      return;
    }
  }
  
  render();
  requestAnimationFrame(update);
}

function render() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw grid
  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      if (grid[y][x] !== 0) {
        ctx.fillStyle = TETROMINOES[grid[y][x]-1].color;
        ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
      }
    }
  }
  
  // Draw grid lines
  ctx.strokeStyle = '#444';
  for (let x = 0; x <= GRID_WIDTH; x++) {
    ctx.beginPath();
    ctx.moveTo(x * BLOCK_SIZE, 0);
    ctx.lineTo(x * BLOCK_SIZE, GRID_HEIGHT * BLOCK_SIZE);
    ctx.stroke();
  }
  
  for (let y = 0; y <= GRID_HEIGHT; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * BLOCK_SIZE);
    ctx.lineTo(GRID_WIDTH * BLOCK_SIZE, y * BLOCK_SIZE);
    ctx.stroke();
  }
  
  // Draw ghost piece (hollow dashed outline)
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.globalAlpha = 0.65;
  for (let row = 0; row < currentPiece.shape.length; row++) {
    for (let col = 0; col < currentPiece.shape[row].length; col++) {
      if (currentPiece.shape[row][col] !== 0) {
        ctx.strokeRect(
          (currentPiece.x + col) * BLOCK_SIZE + 2,
          (ghostY + row) * BLOCK_SIZE + 2,
          BLOCK_SIZE - 4,
          BLOCK_SIZE - 4
        );
      }
    }
  }
  ctx.restore();

  // Draw current piece (100% solid vibrant block with crisp border)
  ctx.globalAlpha = 1.0;
  for (let row = 0; row < currentPiece.shape.length; row++) {
    for (let col = 0; col < currentPiece.shape[row].length; col++) {
      if (currentPiece.shape[row][col] !== 0) {
        const px = (currentPiece.x + col) * BLOCK_SIZE;
        const py = (currentPiece.y + row) * BLOCK_SIZE;
        ctx.fillStyle = currentPiece.color;
        ctx.fillRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 1.5, py + 1.5, BLOCK_SIZE - 3, BLOCK_SIZE - 3);
      }
    }
  }
}

function checkCollision(piece, offsetX = 0, offsetY = 0) {
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col] !== 0) {
        const x = piece.x + col + offsetX;
        const y = piece.y + row + offsetY;
        
        if (x < 0 || x >= GRID_WIDTH || y >= GRID_HEIGHT) {
          return true;
        }
        
        if (y >= 0 && grid[y][x] !== 0) {
          return true;
        }
      }
    }
  }
  return false;
}

function lockPiece() {
  for (let row = 0; row < currentPiece.shape.length; row++) {
    for (let col = 0; col < currentPiece.shape[row].length; col++) {
      if (currentPiece.shape[row][col] !== 0) {
        grid[currentPiece.y + row][currentPiece.x + col] = 
          TETROMINOES.findIndex(t => t.color === currentPiece.color) + 1;
      }
    }
  }
}

function clearLines() {
  let cleared = 0;
  for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
    if (grid[y].every(cell => cell !== 0)) {
      cleared++;
      grid.splice(y, 1);
      grid.unshift(Array(GRID_WIDTH).fill(0));
      y++;
    }
  }
  
  if (cleared > 0) {
    score += calculateScore(cleared);
    linesCleared += cleared;
    level = Math.floor(linesCleared / 10) + 1;
    updateHUD();
  }
}

function calculateScore(lines) {
  switch (lines) {
    case 1: return 100 * level;
    case 2: return 300 * level;
    case 3: return 500 * level;
    case 4: return 800 * level;
    default: return 0;
  }
}

function rotatePiece() {
  const originalShape = JSON.parse(JSON.stringify(currentPiece.shape));
  const rows = currentPiece.shape.length, cols = currentPiece.shape[0].length;
  let rotatedShape = Array.from({ length: cols }, (_, c) => Array.from({ length: rows }, (_, r) => currentPiece.shape[rows - 1 - r][c]));
  
  if (!checkCollision({ ...currentPiece, shape: rotatedShape })) {
    currentPiece.shape = rotatedShape;
    ghostY = calculateGhostY(currentPiece);
    return;
  }
  
  // Try wall kicks
  const centerX = Math.floor(currentPiece.shape[0].length / 2);
  const centerY = Math.floor(currentPiece.shape.length / 2);
  const wallKicks = [
    { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 1 },
    { x: -1, y: -1 }, { x: -1, y: 1 }, { x: 1, y: -1 }, { x: 1, y: 1 }
  ];
  
  for (const kick of wallKicks) {
    const newX = currentPiece.x + kick.x;
    const newY = currentPiece.y + kick.y;
    
    if (!checkCollision({ ...currentPiece, shape: rotatedShape, x: newX, y: newY })) {
      currentPiece.shape = rotatedShape;
      currentPiece.x = newX;
      currentPiece.y = newY;
      ghostY = calculateGhostY(currentPiece);
      return;
    }
  }
  
  // Revert if no wall kick works
  currentPiece.shape = originalShape;
}

function moveLeft() {
  if (!checkCollision(currentPiece, -1, 0)) {
    currentPiece.x--;
    ghostY = calculateGhostY(currentPiece);
  }
}

function moveRight() {
  if (!checkCollision(currentPiece, 1, 0)) {
    currentPiece.x++;
    ghostY = calculateGhostY(currentPiece);
  }
}

function hardDrop() {
  let dropDistance = 0;
  while (!checkCollision(currentPiece, 0, dropDistance + 1)) {
    dropDistance++;
  }
  currentPiece.y += dropDistance;
  lockPiece();
  clearLines();
  spawnNewPiece();
  if (checkCollision(currentPiece)) { gameOver = true; showGameOver(); }
}

function showGameOver() {
  const overlay = document.createElement('div');
  overlay.style.position = 'absolute';
  overlay.style.top = '50%';
  overlay.style.left = '50%';
  overlay.style.transform = 'translate(-50%, -50%)';
  overlay.style.backgroundColor = '#111';
  overlay.style.padding = '20px';
  overlay.style.borderRadius = '10px';
  overlay.style.textAlign = 'center';
  overlay.innerHTML = `
    <h2>Game Over</h2>
    <p>Score: ${score}</p>
    <p style="color:#ffd700;margin-top:6px;">Best: ${highScore}</p>
    <button id="restart">Restart</button>
  `;
  document.body.appendChild(overlay);
  
  document.getElementById('restart').addEventListener('click', () => {
    document.body.removeChild(overlay);
    startGame();
  });
}

// Event listeners
rotateBtn.addEventListener('click', rotatePiece);
leftBtn.addEventListener('click', moveLeft);
rightBtn.addEventListener('click', moveRight);
dropBtn.addEventListener('click', hardDrop);
pauseBtn.addEventListener('click', () => {
  if (gameOver) return;
  paused = !paused;
  pauseBtn.textContent = paused ? "Resume" : "Pause";
  if (!paused) { lastDrop = performance.now(); requestAnimationFrame(update); }
});
restartBtn.addEventListener('click', startGame);

// Touch events
canvas.style.touchAction = "none";
let startX = 0, startY = 0, tX = 0, tY = 0, tTime = 0, dragged = false;

canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  const t = e.touches.item(0);
  startX = tX = t.clientX; startY = tY = t.clientY; tTime = Date.now(); dragged = false;
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  const t = e.touches.item(0);
  const dx = t.clientX - tX, dy = t.clientY - tY;
  if (Math.abs(dx) > 22) {
    if (dx > 0) moveRight(); else moveLeft();
    tX = t.clientX; dragged = true;
  } else if (dy > 30 && Date.now() - tTime > 220) {
    if (!checkCollision(currentPiece, 0, 1)) { currentPiece.y++; ghostY = calculateGhostY(currentPiece); }
    tY = t.clientY; dragged = true;
  }
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
  e.preventDefault();
  const t = e.changedTouches.item(0);
  const dt = Date.now() - tTime;
  const totalDx = Math.abs(t.clientX - startX);
  const totalDy = t.clientY - startY;
  if (totalDy > 35 && totalDy > totalDx * 1.2) {
    if (dt < 320 && !dragged) hardDrop();
  } else if (!dragged && totalDx < 12 && Math.abs(totalDy) < 12 && dt < 260) {
    rotatePiece();
  }
}, { passive: false });
// Keyboard events
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft': moveLeft(); break;
    case 'ArrowRight': moveRight(); break;
    case 'ArrowUp':
      e.preventDefault();
      rotatePiece();
      break;
    case 'ArrowDown':
      e.preventDefault();
      if (!checkCollision(currentPiece, 0, 1)) { currentPiece.y++; ghostY = calculateGhostY(currentPiece); }
      break;
    case ' ':
      e.preventDefault();
      if (e.repeat) return;
      hardDrop();
      break;
    case 'p': 
      if (e.repeat) return;
      pauseBtn.click();
      break;
    case 'r': 
      if (e.repeat) return;
      restartBtn.click();
      break;
  }
});

startGame();
