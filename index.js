 
        // --- Tab Switching Logic ---
        function openTab(evt, tabName) {
            const tabcontent = document.getElementsByClassName("tab-content");
            for (let i = 0; i < tabcontent.length; i++) {
                tabcontent[i].style.display = "none";
            }
            const tablinks = document.getElementsByClassName("tab-link");
            for (let i = 0; i < tablinks.length; i++) {
                tablinks[i].className = tablinks[i].className.replace(" active", "");
            }
            document.getElementById(tabName).style.display = "block";
            evt.currentTarget.className += " active";
        }

        // --- N-Queens Solver ---
        (function() {
            const nInput = document.getElementById('nqueens-input');
            const solveBtn = document.getElementById('nqueens-solve-btn');
            const boardElement = document.getElementById('nqueens-board');
            const solutionInfo = document.getElementById('nqueens-solution-info');
            const prevBtn = document.getElementById('nqueens-prev-btn');
            const nextBtn = document.getElementById('nqueens-next-btn');
            let solutions = [], currentSolutionIndex = 0, n = 4;

            function createBoard(size) {
                boardElement.innerHTML = '';
                boardElement.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
                for (let i = 0; i < size * size; i++) {
                    const square = document.createElement('div');
                    square.classList.add('nqueens-square');
                    square.style.backgroundColor = (Math.floor(i / size) + i % size) % 2 === 0 ? '#f0d9b5' : '#b58863';
                    boardElement.appendChild(square);
                }
                boardElement.style.fontSize = `${Math.max(1, 4 - n * 0.2)}rem`;
            }

            function displaySolution(solution) {
                const squares = boardElement.children;
                for (let i = 0; i < squares.length; i++) squares[i].textContent = '';
                solution.forEach((col, row) => {
                    if (squares[row * n + col]) squares[row * n + col].textContent = '♕';
                });
            }

            function updateSolutionUI() {
                if (solutions.length > 0) {
                    solutionInfo.textContent = `Solution ${currentSolutionIndex + 1} of ${solutions.length}`;
                    displaySolution(solutions[currentSolutionIndex]);
                    prevBtn.style.display = 'inline-block';
                    nextBtn.style.display = 'inline-block';
                    prevBtn.disabled = currentSolutionIndex === 0;
                    nextBtn.disabled = currentSolutionIndex === solutions.length - 1;
                } else {
                    solutionInfo.textContent = `No solutions found for N = ${n}.`;
                    prevBtn.style.display = 'none';
                    nextBtn.style.display = 'none';
                }
            }

            function isSafe(board, row, col) {
                for (let i = 0; i < row; i++) {
                    if (board[i] === col || board[i] - i === col - row || board[i] + i === col + row) return false;
                }
                return true;
            }

            function solve(board, row) {
                if (row === n) {
                    solutions.push([...board]);
                    return;
                }
                for (let col = 0; col < n; col++) {
                    if (isSafe(board, row, col)) {
                        board[row] = col;
                        solve(board, row + 1);
                    }
                }
            }

            solveBtn.addEventListener('click', () => {
                n = parseInt(nInput.value, 10);
                if (isNaN(n) || n < 1) return;
                solutions = []; currentSolutionIndex = 0;
                createBoard(n);
                solutionInfo.textContent = `Solving for N = ${n}...`;
                setTimeout(() => {
                    solve(new Array(n), 0);
                    updateSolutionUI();
                }, 50);
            });
            prevBtn.addEventListener('click', () => { if (currentSolutionIndex > 0) { currentSolutionIndex--; updateSolutionUI(); } });
            nextBtn.addEventListener('click', () => { if (currentSolutionIndex < solutions.length - 1) { currentSolutionIndex++; updateSolutionUI(); } });
            createBoard(parseInt(nInput.value, 10));
        })();

        // --- Sudoku Solver ---
        (function() {
            const boardElement = document.getElementById('sudoku-board');
            const solveBtn = document.getElementById('sudoku-solve-btn');
            const clearBtn = document.getElementById('sudoku-clear-btn');
            const messageArea = document.getElementById('sudoku-message-area');
            const GRID_SIZE = 9;

            function createBoard() {
                boardElement.innerHTML = '';
                for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
                    const cell = document.createElement('input');
                    cell.type = 'number';
                    cell.classList.add('sudoku-cell');
                    cell.addEventListener('input', (e) => {
                        if (!/^[1-9]$/.test(e.target.value)) e.target.value = '';
                    });
                    boardElement.appendChild(cell);
                }
            }

            function getBoardState() {
                const board = [];
                const cells = boardElement.querySelectorAll('.sudoku-cell');
                for (let i = 0; i < GRID_SIZE; i++) {
                    const row = [];
                    for (let j = 0; j < GRID_SIZE; j++) {
                        row.push(cells[i * GRID_SIZE + j].value ? parseInt(cells[i * GRID_SIZE + j].value, 10) : 0);
                    }
                    board.push(row);
                }
                return board;
            }

            function setBoardState(board) {
                const cells = boardElement.querySelectorAll('.sudoku-cell');
                for (let i = 0; i < GRID_SIZE; i++) {
                    for (let j = 0; j < GRID_SIZE; j++) {
                        cells[i * GRID_SIZE + j].value = board[i][j] !== 0 ? board[i][j] : '';
                    }
                }
            }

            function clearBoard() {
                boardElement.querySelectorAll('.sudoku-cell').forEach(cell => {
                    cell.value = '';
                    cell.classList.remove('fixed');
                    cell.disabled = false;
                });
                messageArea.textContent = '';
            }

            function isPlacementValid(board, number, row, col) {
                for (let i = 0; i < GRID_SIZE; i++) if (board[row][i] === number || board[i][col] === number) return false;
                const boxStartRow = row - row % 3, boxStartCol = col - col % 3;
                for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (board[boxStartRow + i][boxStartCol + j] === number) return false;
                return true;
            }

            function solve(board) {
                for (let row = 0; row < GRID_SIZE; row++) {
                    for (let col = 0; col < GRID_SIZE; col++) {
                        if (board[row][col] === 0) {
                            for (let num = 1; num <= GRID_SIZE; num++) {
                                if (isPlacementValid(board, num, row, col)) {
                                    board[row][col] = num;
                                    if (solve(board)) return true;
                                    board[row][col] = 0;
                                }
                            }
                            return false;
                        }
                    }
                }
                return true;
            }

            solveBtn.addEventListener('click', () => {
                const board = getBoardState();
                boardElement.querySelectorAll('.sudoku-cell').forEach((cell, i) => {
                    if (cell.value) {
                        cell.classList.add('fixed');
                        cell.disabled = true;
                    }
                });
                if (solve(board)) {
                    setBoardState(board);
                    messageArea.textContent = 'Solved successfully!';
                    messageArea.className = 'message-area success';
                } else {
                    messageArea.textContent = 'This puzzle is unsolvable.';
                    messageArea.className = 'message-area error';
                    boardElement.querySelectorAll('.sudoku-cell.fixed').forEach(c => c.disabled = false);
                }
            });
            clearBtn.addEventListener('click', clearBoard);
            createBoard();
        })();

        // --- Rat in a Maze Solver ---
        (function() {
            const boardElement = document.getElementById('maze-board');
            const solveBtn = document.getElementById('maze-solve-btn');
            const clearBtn = document.getElementById('maze-clear-btn');
            const sizeInput = document.getElementById('maze-size-input');
            const messageArea = document.getElementById('maze-message-area');
            let MAZE_SIZE = 10;

            function createMaze() {
                MAZE_SIZE = parseInt(sizeInput.value, 10);
                boardElement.innerHTML = '';
                boardElement.style.gridTemplateColumns = `repeat(${MAZE_SIZE}, 1fr)`;
                messageArea.textContent = '';
                for (let i = 0; i < MAZE_SIZE; i++) {
                    for (let j = 0; j < MAZE_SIZE; j++) {
                        const cell = document.createElement('div');
                        cell.classList.add('maze-cell');
                        cell.dataset.row = i; cell.dataset.col = j;
                        if (i === 0 && j === 0) {
                            cell.classList.add('start'); cell.textContent = '🐀';
                        } else if (i === MAZE_SIZE - 1 && j === MAZE_SIZE - 1) {
                            cell.classList.add('end'); cell.textContent = '�';
                        } else {
                            cell.addEventListener('click', () => cell.classList.toggle('wall'));
                        }
                        boardElement.appendChild(cell);
                    }
                }
            }

            function getMazeState() {
                const maze = [];
                for (let i = 0; i < MAZE_SIZE; i++) {
                    const row = [];
                    for (let j = 0; j < MAZE_SIZE; j++) {
                        row.push(document.querySelector(`.maze-cell[data-row='${i}'][data-col='${j}']`).classList.contains('wall') ? 0 : 1);
                    }
                    maze.push(row);
                }
                return maze;
            }
            
            function resetVisualization() {
                boardElement.querySelectorAll('.maze-cell').forEach(cell => {
                    if (!cell.classList.contains('start') && !cell.classList.contains('end') && !cell.classList.contains('wall')) {
                         cell.classList.remove('solution', 'visited');
                    }
                });
            }

            function isSafe(maze, sol, x, y) {
                return x >= 0 && x < MAZE_SIZE && y >= 0 && y < MAZE_SIZE && maze[x][y] === 1 && sol[x][y] === 0;
            }

            async function solveMazeUtil(maze, sol, x, y) {
                if (x === MAZE_SIZE - 1 && y === MAZE_SIZE - 1 && maze[x][y] === 1) {
                    sol[x][y] = 1;
                    return true;
                }
                if (isSafe(maze, sol, x, y)) {
                    sol[x][y] = 1;
                    const cell = document.querySelector(`.maze-cell[data-row='${x}'][data-col='${y}']`);
                    if (!cell.classList.contains('start')) {
                        cell.classList.add('visited');
                        await new Promise(r => setTimeout(r, 25));
                    }
                    if (await solveMazeUtil(maze, sol, x, y + 1)) return true;
                    if (await solveMazeUtil(maze, sol, x + 1, y)) return true;
                    if (await solveMazeUtil(maze, sol, x, y - 1)) return true;
                    if (await solveMazeUtil(maze, sol, x - 1, y)) return true;
                    sol[x][y] = 0;
                    if (!cell.classList.contains('start')) cell.classList.remove('visited');
                    return false;
                }
                return false;
            }

            solveBtn.addEventListener('click', async () => {
                resetVisualization();
                const maze = getMazeState();
                const sol = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
                messageArea.textContent = 'Solving...'; messageArea.className = 'message-area';
                if (await solveMazeUtil(maze, sol, 0, 0)) {
                    messageArea.textContent = 'Path Found!'; messageArea.className = 'message-area success';
                    for (let i = 0; i < MAZE_SIZE; i++) for (let j = 0; j < MAZE_SIZE; j++) if (sol[i][j] === 1) {
                        const cell = document.querySelector(`.maze-cell[data-row='${i}'][data-col='${j}']`);
                        cell.classList.remove('visited'); cell.classList.add('solution');
                    }
                } else {
                    messageArea.textContent = 'No path exists!'; messageArea.className = 'message-area error';
                }
            });
            clearBtn.addEventListener('click', () => {
                boardElement.querySelectorAll('.maze-cell').forEach(cell => {
                    if (!cell.classList.contains('start') && !cell.classList.contains('end')) {
                        cell.classList.remove('wall', 'solution', 'visited');
                    }
                });
                messageArea.textContent = '';
            });
            sizeInput.addEventListener('change', createMaze);
            createMaze();
        })();
    