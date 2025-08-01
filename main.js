let config = {
  type: Phaser.AUTO,
  width: 300,
  height: 300,
  backgroundColor: "#ffffff",
  parent: "game",
  scene: {
    create,
    update,
  },
};

let game = new Phaser.Game(config);

let scoreX = 0;
let scoreO = 0;


let grid, currentPlayer, scene, difficulty;

function create() {
  scene = this;
  grid = [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];
  currentPlayer = "X";
  difficulty = document.getElementById("difficulty").value;

  drawBoard(scene);

  scene.input.on("pointerdown", handleClick);
}



function showWinner(winner) {
  const status = document.getElementById("status");
  status.textContent = winner === "draw" ? "¡X DRAW O!" : `¡${winner} WIN!`;
  status.style.color =
    winner === "X" ? "#00ffc8" : winner === "O" ? "#00ffc8" : "#00ffc8";
  status.style.transform = "scale(0.5)";
  status.style.opacity = "0";

  // Animation (scale + fade-in)
  setTimeout(() => {
    status.style.transition = "transform 0.4s ease, opacity 0.4s ease";
    status.style.transform = "scale(1.2)";
    status.style.opacity = "1";
  }, 10);

  // Increase score
  if (winner === "X") {
    scoreX++;
    document.getElementById("scoreX").textContent = scoreX;
  } else if (winner === "O") {
    scoreO++;
    document.getElementById("scoreO").textContent = scoreO;
  }

  // Disable clicks until reboot
  scene.input.off("pointerdown");
}

function update() {}

function drawBoard(scene) {
  let g = scene.add.graphics();
  g.lineStyle(2, 0x000000);

  g.strokeLineShape(new Phaser.Geom.Line(100, 0, 100, 300));
  g.strokeLineShape(new Phaser.Geom.Line(200, 0, 200, 300));
  g.strokeLineShape(new Phaser.Geom.Line(0, 100, 300, 100));
  g.strokeLineShape(new Phaser.Geom.Line(0, 200, 300, 200));
}

function handleClick(pointer) {
  let row = Math.floor(pointer.y / 100);
  let col = Math.floor(pointer.x / 100);

  if (grid[row][col] === "" && currentPlayer === "X") {
    makeMove(row, col, "X");

    if (checkWin("X")) {
      showWinner("X");

      return;
    }

    if (isFull()) {
      showWinner("draw");

      return;
    }

    currentPlayer = "O";
    scene.time.delayedCall(400, () => {
      cpuMove();
    });
  }
}

function makeMove(row, col, symbol) {
  grid[row][col] = symbol;
  let style = { fontSize: "64px", color: "#000" };
  scene.add.text(col * 100 + 30, row * 100 + 15, symbol, style);
}

function cpuMove() {
  let move;

  if (difficulty === 'easy') {
    move = getRandomMove();
  } else if (difficulty === 'medium') {
    move = getMediumMove();
  } else if (difficulty === 'hard') {
    move = getHardMove();
  } else if (difficulty === 'impossible') {
    move = getBestMoveMinimax('O');
  }

  if (!move) return;

  makeMove(move.row, move.col, 'O');

  if (checkWin('O')) {
    showWinner('O');
    return;
  }

  if (isFull()) {
    showWinner('draw');
    return;
  }

  currentPlayer = 'X';
}


function getRandomMove() {
  let empty = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[r][c] === "") {
        empty.push({ row: r, col: c });
      }
    }
  }
  return empty.length ? Phaser.Utils.Array.GetRandom(empty) : null;
}

function getMediumMove() {
  
  let win = findWinningMove('O');
  if (win) return win;

  
  let block = findWinningMove('X');
  if (block) return block;

  
  return getRandomMove();
}



function checkWin(player) {
  for (let i = 0; i < 3; i++) {
    if (grid[i][0] === player && grid[i][1] === player && grid[i][2] === player)
      return true;
    if (grid[0][i] === player && grid[1][i] === player && grid[2][i] === player)
      return true;
  }
  if (grid[0][0] === player && grid[1][1] === player && grid[2][2] === player)
    return true;
  if (grid[0][2] === player && grid[1][1] === player && grid[2][0] === player)
    return true;

  return false;
}

function findWinningMove(player) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = player;
        if (checkWin(player)) {
          grid[r][c] = '';
          return { row: r, col: c };
        }
        grid[r][c] = '';
      }
    }
  }
  return null;
}

function getHardMove() {
    let win = findWinningMove('O');
  if (win) return win;
  
    let block = findWinningMove('X');
  if (block) return block;

    if (grid[1][1] === '') return { row: 1, col: 1 };

      const corners = [
    { row: 0, col: 0 },
    { row: 0, col: 2 },
    { row: 2, col: 0 },
    { row: 2, col: 2 }
  ]

let freeCorners = corners.filter(pos => grid[pos.row][pos.col] === '');
  if (freeCorners.length > 0) {
    return Phaser.Utils.Array.GetRandom(freeCorners);
  }

  return getRandomMove();
}

function getBestMoveMinimax(player) {
  let bestScore = -Infinity;
  let move = null;

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = player;
        let score = minimax(grid, 0, false);
        grid[r][c] = '';
        if (score > bestScore) {
          bestScore = score;
          move = { row: r, col: c };
        }
      }
    }
  }

  return move;
}

function minimax(board, depth, isMaximizing) {
  let result = getWinner();
  if (result !== null) {
    const scores = { X: -1, O: 1, draw: 0 };
    return scores[result];
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[r][c] === '') {
          board[r][c] = 'O';
          let score = minimax(board, depth + 1, false);
          board[r][c] = '';
          bestScore = Math.max(score, bestScore);
        }
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[r][c] === '') {
          board[r][c] = 'X';
          let score = minimax(board, depth + 1, true);
          board[r][c] = '';
          bestScore = Math.min(score, bestScore);
        }
      }
    }
    return bestScore;
  }
}

function getWinner() {
  if (checkWin('X')) return 'X';
  if (checkWin('O')) return 'O';
  if (isFull()) return 'draw';
  return null;
}


function isFull() {
  return grid.flat().every((cell) => cell !== "");
}

function restartGame() {
  document.getElementById("status").textContent = "Waiting...";
  document.getElementById("status").style.color = "#00ffc8";
  document.getElementById("status").style.transform = "scale(1)";
  document.getElementById("status").style.opacity = "1";
  game.scene.scenes[0].scene.restart();
}

function changeDifficulty(value) {
  difficulty = value;
  document.getElementById("status").textContent = `You vs CPU – ${capitalize(
    value
  )}`;
  restartGame();
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
