(function() {
  const boardEl = document.getElementById('board');
  const messageEl = document.getElementById('message');
  const resetBtn = document.getElementById('reset-btn');
  const modeRadios = document.querySelectorAll('input[name="mode"]');
  const playerXScoreEl = document.getElementById('playerX-score');
  const playerOScoreEl = document.getElementById('playerO-score');
  const tiesScoreEl = document.getElementById('ties-score');

  let board = ['', '', '', '', '', '', '', '', ''];
  let currentPlayer = 'X';
  let gameOver = false;
  let scores = {X: 0, O: 0, ties: 0};
  let mode = 'pvp'; // default Player vs Player
  const winningCombos = [
    [0,1,2],[3,4,5],[6,7,8], 
    [0,3,6],[1,4,7],[2,5,8], 
    [0,4,8],[2,4,6]          
  ];
  function createBoard() {
    boardEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.setAttribute('data-index', i);
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', 0);
      cell.addEventListener('click', onCellClick);
      cell.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !gameOver) {
          e.preventDefault();
          onCellClick(e);
        }
      });
      boardEl.appendChild(cell);
    }
  }
  function onCellClick(e) {
    if (gameOver) return;
    const index = e.target.getAttribute('data-index');
    if (board[index] !== '') return;
    makeMove(index, currentPlayer);
    if (!gameOver && mode === 'pvc' && currentPlayer === 'O') {
      setTimeout(computerMove, 500);
    }
  }
  function makeMove(index, player) {
    board[index] = player;
    updateBoard();
    if (checkWin(player)) {
      gameOver = true;
      highlightWin(player);
      updateScores(player);
      messageEl.textContent = `Player ${player} wins!`;
    } else if (board.every(cell => cell !== '')) {
      gameOver = true;
      updateScores('tie');
      messageEl.textContent = "It's a tie!";
    } else {
      currentPlayer = (player === 'X') ? 'O' : 'X';
      messageEl.textContent = mode === 'pvc' && currentPlayer === 'O' ? "Computer's turn" : `Player ${currentPlayer}'s turn`;
    }
  }

  function updateBoard() {
    boardEl.querySelectorAll('.cell').forEach((cell, idx) => {
      cell.textContent = board[idx];
      if (board[idx] !== '') {
        cell.classList.add('disabled');
      } else {
        cell.classList.remove('disabled');
        cell.classList.remove('win');
      }
    });
  }
  function checkWin(player) {
    return winningCombos.some(combo => combo.every(i => board[i] === player));
  }

  function highlightWin(player) {
    for (const combo of winningCombos) {
      if (combo.every(i => board[i] === player)) {
        combo.forEach(i => {
          const cell = boardEl.querySelector(`.cell[data-index='${i}']`);
          cell.classList.add('win');
        });
        break;
      }
    }
    boardEl.querySelectorAll('.cell').forEach(cell => cell.classList.add('disabled'));
  }
  function computerMove() {
    if (gameOver) return;

    let move = findWinningMove('O');
    if (move === -1) move = findWinningMove('X');
    if (move === -1 && board[4] === '') move = 4;
    const corners = [0,2,6,8];
    if (move === -1) {
      const openCorners = corners.filter(i => board[i] === '');
      if (openCorners.length > 0) move = openCorners[Math.floor(Math.random()*openCorners.length)];
    }
    if (move === -1) {
      const openCells = board.map((cell,i) => cell === '' ? i : -1).filter(i => i !== -1);
      move = openCells[Math.floor(Math.random()*openCells.length)];
    }

    if (move !== -1) {
      makeMove(move, 'O');
    }
  }
  function findWinningMove(player) {
    for (const combo of winningCombos) {
      const marks = combo.map(i => board[i]);
      const countPlayer = marks.filter(m => m === player).length;
      const countEmpty = marks.filter(m => m === '').length;
      if (countPlayer === 2 && countEmpty === 1) {
        return combo.find(i => board[i] === '');
      }
    }
    return -1;
  }
  function updateScores(winner) {
    if (winner === 'X') scores.X++;
    else if (winner === 'O') scores.O++;
    else if (winner === 'tie') scores.ties++;
    playerXScoreEl.textContent = `X: ${scores.X}`;
    playerOScoreEl.textContent = `O: ${scores.O}`;
    tiesScoreEl.textContent = `Ties: ${scores.ties}`;
  }
  function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameOver = false;
    messageEl.textContent = `Player ${currentPlayer}'s turn`;
    updateBoard();
  }
  function onModeChange(e) {
    mode = e.target.value;
    resetGame();
  }

  createBoard();
  updateBoard();
  messageEl.textContent = `Player ${currentPlayer}'s turn`;

  resetBtn.addEventListener('click', resetGame);
  modeRadios.forEach(radio => radio.addEventListener('change', onModeChange));
})();
