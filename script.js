class MinesweeperGame {
    constructor() {
        this.difficulties = {
            beginner: { 
                rows: 9, 
                cols: 9, 
                mines: 10,
                name: 'Beginner',
                description: '9×9 grid, 10 mines'
            },
            intermediate: { 
                rows: 16, 
                cols: 16, 
                mines: 40,
                name: 'Intermediate',
                description: '16×16 grid, 40 mines'
            },
            expert: { 
                rows: 16, 
                cols: 30, 
                mines: 99,
                name: 'Expert',
                description: '16×30 grid, 99 mines'
            },
            custom: {
                rows: 10,
                cols: 10,
                mines: 15,
                name: 'Custom',
                description: 'Customizable settings'
            }
        };
        
        this.currentDifficulty = 'beginner';
        this.gameState = 'ready'; // ready, playing, won, lost
        this.board = [];
        this.minePositions = new Set();
        this.revealedCells = 0;
        this.flaggedCells = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.firstClick = true;
        this.currentLeaderboardTab = 'beginner';
        
        // Initialize leaderboard data
        this.initializeLeaderboard();
        
        this.initializeDOM();
        this.bindEvents();
        this.newGame();
    }
    
    initializeDOM() {
        this.gridContainer = document.getElementById('grid-container');
        this.mineCountDisplay = document.getElementById('mine-count');
        this.timerDisplay = document.getElementById('time-count');
        this.resetBtn = document.getElementById('reset-btn');
        this.gameStatus = document.getElementById('game-status');
        this.statusText = document.getElementById('status-text');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.revealAllBtn = document.getElementById('reveal-all-btn');
        this.leaderboardBtn = document.getElementById('leaderboard-btn');
        this.leaderboardModal = document.getElementById('leaderboard-modal');
        this.closeLeaderboardBtn = document.getElementById('close-leaderboard-btn');
        this.winStats = document.getElementById('win-stats');
        this.finalTime = document.getElementById('final-time');
        this.finalRank = document.getElementById('final-rank');
        this.leaderboardList = document.getElementById('leaderboard-list');
    }

    generateBoard() {
        const config = this.difficulties[this.currentDifficulty];
        this.board = [];
        this.minePositions.clear();
        
        // Initialize board with cell objects
        for (let row = 0; row < config.rows; row++) {
            this.board[row] = [];
            for (let col = 0; col < config.cols; col++) {
                this.board[row][col] = this.createCell();
            }
        }
        
        this.createGridHTML();
        this.updateDisplay();
    }

    createCell() {
        return {
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            adjacentMines: 0,
            element: null,
            row: null,
            col: null
        };
    }

    createGridHTML() {
        const config = this.difficulties[this.currentDifficulty];
        this.gridContainer.innerHTML = '';
        this.gridContainer.className = `grid-container grid-${this.currentDifficulty}`;
        
        // Set CSS custom properties for dynamic grid sizing
        this.gridContainer.style.setProperty('--grid-cols', config.cols);
        this.gridContainer.style.setProperty('--grid-rows', config.rows);
        
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cellElement = this.createCellElement(row, col);
                this.board[row][col].element = cellElement;
                this.board[row][col].row = row;
                this.board[row][col].col = col;
                this.gridContainer.appendChild(cellElement);
            }
        }
    }

    createCellElement(row, col) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = row;
        cell.dataset.col = col;
        
        // Add accessibility attributes
        cell.setAttribute('role', 'button');
        cell.setAttribute('aria-label', `Cell ${row + 1}, ${col + 1}`);
        cell.tabIndex = 0;
        
        return cell;
    }

    placeMines(excludeRow, excludeCol) {
        const config = this.difficulties[this.currentDifficulty];
        this.minePositions.clear();
        
        // Create array of all possible positions
        const allPositions = [];
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                // Exclude first click position and surrounding cells
                if (!this.isInExclusionZone(row, col, excludeRow, excludeCol)) {
                    allPositions.push({ row, col });
                }
            }
        }
        
        // Shuffle array using Fisher-Yates algorithm
        this.shuffleArray(allPositions);
        
        // Place mines in first N positions
        for (let i = 0; i < config.mines && i < allPositions.length; i++) {
            const { row, col } = allPositions[i];
            this.board[row][col].isMine = true;
            this.minePositions.add(`${row},${col}`);
        }
        
        this.calculateAdjacentMines();
    }

    isInExclusionZone(row, col, excludeRow, excludeCol) {
        // Exclude first click and 3x3 area around it for better gameplay
        return Math.abs(row - excludeRow) <= 1 && Math.abs(col - excludeCol) <= 1;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    calculateAdjacentMines() {
        const config = this.difficulties[this.currentDifficulty];
        
        // Reset all adjacent mine counts
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                if (!this.board[row][col].isMine) {
                    this.board[row][col].adjacentMines = 0;
                }
            }
        }
        
        // Calculate adjacent mines for each mine
        this.minePositions.forEach(position => {
            const [row, col] = position.split(',').map(Number);
            this.incrementAdjacentCells(row, col);
        });
    }

    incrementAdjacentCells(mineRow, mineCol) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = mineRow + dRow;
            const newCol = mineCol + dCol;
            
            if (this.isValidCell(newRow, newCol) && 
                !this.board[newRow][newCol].isMine) {
                this.board[newRow][newCol].adjacentMines++;
            }
        });
    }

    isValidCell(row, col) {
        const config = this.difficulties[this.currentDifficulty];
        return row >= 0 && row < config.rows && col >= 0 && col < config.cols;
    }

    bindEvents() {
        // Grid event delegation
        this.gridContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.handleCellClick(row, col);
            }
        });
        
        this.gridContainer.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.handleRightClick(row, col);
            }
        });
        
        // Middle click for chord (reveal surrounding)
        this.gridContainer.addEventListener('mousedown', (e) => {
            if (e.button === 1 && e.target.classList.contains('cell')) {
                e.preventDefault();
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.handleChordClick(row, col);
            }
        });
        
        // Control buttons
        this.resetBtn.addEventListener('click', () => this.newGame());
        this.newGameBtn.addEventListener('click', () => this.newGame());
        this.revealAllBtn.addEventListener('click', () => this.revealAllBoard());
        this.leaderboardBtn.addEventListener('click', () => this.showLeaderboard());
        this.closeLeaderboardBtn.addEventListener('click', () => this.hideLeaderboard());
        
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.changeDifficulty(e.target.dataset.difficulty);
            });
        });
        
        // Leaderboard tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchLeaderboardTab(e.target.dataset.difficulty);
            });
        });
    }

    handleCellClick(row, col) {
        if (this.gameState !== 'ready' && this.gameState !== 'playing') return;
        
        const cell = this.board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;
        
        // First click - place mines
        if (this.firstClick) {
            this.placeMines(row, col);
            this.gameState = 'playing';
            this.startTimer();
            this.firstClick = false;
        }
        
        this.revealCell(row, col);
    }

    handleRightClick(row, col) {
        if (this.gameState !== 'playing') return;
        
        const cell = this.board[row][col];
        if (cell.isRevealed) return;
        
        this.toggleFlag(row, col);
    }

    revealCell(row, col) {
        const cell = this.board[row][col];
        
        // Don't reveal if already revealed, flagged, or game over
        if (cell.isRevealed || cell.isFlagged || 
            (this.gameState !== 'playing' && this.gameState !== 'ready')) {
            return;
        }
        
        // Reveal the cell
        cell.isRevealed = true;
        this.revealedCells++;
        this.updateCellDisplay(row, col);
        
        // Check if mine was clicked
        if (cell.isMine) {
            this.gameOver(false);
            return;
        }
        
        // If empty cell (no adjacent mines), cascade reveal
        if (cell.adjacentMines === 0) {
            this.cascadeReveal(row, col);
        }
        
        // Check win condition
        this.checkWinCondition();
    }

    cascadeReveal(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidCell(newRow, newCol)) {
                const adjacentCell = this.board[newRow][newCol];
                
                // Only reveal if not already revealed and not flagged
                if (!adjacentCell.isRevealed && !adjacentCell.isFlagged) {
                    this.revealCell(newRow, newCol);
                }
            }
        });
    }

    toggleFlag(row, col) {
        const cell = this.board[row][col];
        const config = this.difficulties[this.currentDifficulty];
        
        // Can't flag revealed cells
        if (cell.isRevealed) return;
        
        if (cell.isFlagged) {
            // Remove flag
            cell.isFlagged = false;
            this.flaggedCells--;
        } else {
            // Add flag (only if we haven't exceeded mine count)
            if (this.flaggedCells < config.mines) {
                cell.isFlagged = true;
                this.flaggedCells++;
            }
        }
        
        this.updateCellDisplay(row, col);
        this.updateDisplay();
    }

    newGame() {
        this.gameState = 'ready';
        this.revealedCells = 0;
        this.flaggedCells = 0;
        this.timer = 0;
        this.firstClick = true;
        
        this.stopTimer();
        this.updateDisplay();
        this.hideGameStatus();
        this.generateBoard();
        this.resetBtn.textContent = '🙂';
    }

    changeDifficulty(difficulty) {
        if (this.difficulties[difficulty]) {
            this.currentDifficulty = difficulty;
            
            // Update active button
            document.querySelectorAll('.difficulty-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');
            
            this.newGame();
        }
    }

    updateDisplay() {
        const config = this.difficulties[this.currentDifficulty];
        const remainingMines = config.mines - this.flaggedCells;
        
        this.mineCountDisplay.textContent = remainingMines.toString().padStart(3, '0');
        this.timerDisplay.textContent = this.timer.toString().padStart(3, '0');
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    showGameStatus(won) {
        this.gameStatus.classList.remove('hidden');
        this.statusText.textContent = won ? 'You Win!' : 'Game Over!';
        this.resetBtn.textContent = won ? '😎' : '😵';
    }

    hideGameStatus() {
        this.gameStatus.classList.add('hidden');
        this.winStats.classList.add('hidden');
    }
    
    showLeaderboard() {
        this.updateLeaderboardDisplay();
        this.leaderboardModal.classList.remove('hidden');
    }
    
    hideLeaderboard() {
        this.leaderboardModal.classList.add('hidden');
    }
    
    switchLeaderboardTab(difficulty) {
        this.currentLeaderboardTab = difficulty;
        
        // Update active tab
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-difficulty="${difficulty}"].tab-btn`).classList.add('active');
        
        this.updateLeaderboardDisplay();
    }

    updateCellDisplay(row, col) {
        const cell = this.board[row][col];
        const element = cell.element;
        
        // Reset classes
        element.className = 'cell';
        element.textContent = '';
        
        if (cell.isFlagged) {
            element.classList.add('flagged');
        } else if (cell.isRevealed) {
            element.classList.add('revealed');
            
            // Add reveal animation
            element.classList.add('reveal-animation');
            
            if (cell.isMine) {
                element.classList.add('mine');
                if (this.gameState === 'lost') {
                    element.classList.add('exploded');
                }
            } else if (cell.adjacentMines > 0) {
                element.classList.add(`number-${cell.adjacentMines}`);
                element.textContent = cell.adjacentMines;
            }
            
            // Remove animation class after animation completes
            setTimeout(() => {
                element.classList.remove('reveal-animation');
            }, 200);
        }
    }

    // Board validation and debug methods
    validateBoard() {
        const config = this.difficulties[this.currentDifficulty];
        const actualMines = this.minePositions.size;
        
        if (actualMines !== config.mines) {
            console.error(`Mine count mismatch: expected ${config.mines}, got ${actualMines}`);
            return false;
        }
        
        // Validate adjacent mine counts
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (!cell.isMine) {
                    const calculatedCount = this.countAdjacentMines(row, col);
                    if (cell.adjacentMines !== calculatedCount) {
                        console.error(`Adjacent mine count error at (${row}, ${col}): expected ${calculatedCount}, got ${cell.adjacentMines}`);
                        return false;
                    }
                }
            }
        }
        
        return true;
    }

    countAdjacentMines(row, col) {
        let count = 0;
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidCell(newRow, newCol) && 
                this.board[newRow][newCol].isMine) {
                count++;
            }
        });
        
        return count;
    }

    debugBoard() {
        const config = this.difficulties[this.currentDifficulty];
        let boardStr = '\n';
        
        for (let row = 0; row < config.rows; row++) {
            let rowStr = '';
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (cell.isMine) {
                    rowStr += '* ';
                } else if (cell.adjacentMines > 0) {
                    rowStr += cell.adjacentMines + ' ';
                } else {
                    rowStr += '. ';
                }
            }
            boardStr += rowStr + '\n';
        }
        
        console.log('Board layout:', boardStr);
        console.log('Mine positions:', Array.from(this.minePositions));
    }

    handleChordClick(row, col) {
        const cell = this.board[row][col];
        
        // Only allow chord on revealed cells with numbers
        if (!cell.isRevealed || cell.isMine || cell.adjacentMines === 0) {
            return;
        }
        
        // Count flags around this cell
        const surroundingFlags = this.countSurroundingFlags(row, col);
        
        // Only chord if flag count matches adjacent mine count
        if (surroundingFlags === cell.adjacentMines) {
            this.revealSurroundingCells(row, col);
        }
    }

    countSurroundingFlags(row, col) {
        let flagCount = 0;
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidCell(newRow, newCol) && 
                this.board[newRow][newCol].isFlagged) {
                flagCount++;
            }
        });
        
        return flagCount;
    }

    revealSurroundingCells(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidCell(newRow, newCol)) {
                const adjacentCell = this.board[newRow][newCol];
                if (!adjacentCell.isRevealed && !adjacentCell.isFlagged) {
                    this.revealCell(newRow, newCol);
                }
            }
        });
    }

    gameOver(won) {
        this.gameState = won ? 'won' : 'lost';
        this.stopTimer();
        
        if (won) {
            this.handleWin();
        } else {
            // Reveal all mines when game is lost
            this.revealAllMines();
            this.showGameStatus(false);
        }
    }
    
    handleWin() {
        const time = this.timer;
        const rank = this.addScore(this.currentDifficulty, time);
        
        // Show win stats
        this.finalTime.textContent = time.toString().padStart(3, '0');
        this.finalRank.textContent = `#${rank}`;
        this.winStats.classList.remove('hidden');
        
        this.showGameStatus(true);
    }

    revealAllMines() {
        this.minePositions.forEach(position => {
            const [row, col] = position.split(',').map(Number);
            const cell = this.board[row][col];
            
            if (!cell.isRevealed) {
                cell.isRevealed = true;
                this.updateCellDisplay(row, col);
            }
        });
        
        // Also show incorrectly flagged cells
        const config = this.difficulties[this.currentDifficulty];
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (cell.isFlagged && !cell.isMine) {
                    cell.element.classList.add('wrong-flag');
                }
            }
        }
    }

    checkWinCondition() {
        const config = this.difficulties[this.currentDifficulty];
        const totalCells = config.rows * config.cols;
        const totalMines = config.mines;
        
        // Win when all non-mine cells are revealed
        if (this.revealedCells === totalCells - totalMines) {
            this.gameOver(true);
            
            // Auto-flag remaining mines
            this.minePositions.forEach(position => {
                const [row, col] = position.split(',').map(Number);
                const cell = this.board[row][col];
                if (!cell.isFlagged) {
                    cell.isFlagged = true;
                    this.flaggedCells++;
                    this.updateCellDisplay(row, col);
                }
            });
            
            this.updateDisplay();
        }
    }

    setCustomDifficulty(rows, cols, mines) {
        const maxMines = (rows * cols) - 9; // Reserve 3x3 area around first click
        
        if (rows < 5 || rows > 50 || cols < 5 || cols > 50) {
            throw new Error('Grid size must be between 5×5 and 50×50');
        }
        
        if (mines < 1 || mines > maxMines) {
            throw new Error(`Mine count must be between 1 and ${maxMines}`);
        }
        
        this.difficulties.custom = {
            rows,
            cols,
            mines,
            name: 'Custom',
            description: `${rows}×${cols} grid, ${mines} mines`
        };
        
        this.currentDifficulty = 'custom';
        this.newGame();
    }

    revealAllBoard() {
        // Only allow if game is in progress
        if (this.gameState !== 'playing' && this.gameState !== 'ready') {
            return;
        }
        
        // If it's the first click, we need to place mines first
        if (this.firstClick) {
            // Place mines at a random location to initialize the board
            this.placeMines(0, 0);
            this.firstClick = false;
        }
        
        // Stop the timer
        this.stopTimer();
        
        // Set game state to ended
        this.gameState = 'revealed';
        
        // Reveal all cells
        const config = this.difficulties[this.currentDifficulty];
        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const cell = this.board[row][col];
                if (!cell.isRevealed) {
                    cell.isRevealed = true;
                    // Don't increment revealedCells counter for reveal all
                    this.updateCellDisplay(row, col);
                }
            }
        }
        
        // Update reset button face
        this.resetBtn.textContent = '🤔';
        
        // Show all mine positions clearly with better highlighting
        this.minePositions.forEach(position => {
            const [row, col] = position.split(',').map(Number);
            const element = this.board[row][col].element;
            element.style.backgroundColor = '#ffff00'; // Highlight mines in yellow
            element.style.border = '2px solid #ff0000'; // Red border for mines
        });
    }
    
    initializeLeaderboard() {
        // Load scores from localStorage or initialize empty
        const savedScores = localStorage.getItem('minesweeper-scores');
        if (savedScores) {
            this.leaderboard = JSON.parse(savedScores);
        } else {
            this.leaderboard = {
                beginner: [],
                intermediate: [],
                expert: []
            };
        }
    }
    
    saveLeaderboard() {
        localStorage.setItem('minesweeper-scores', JSON.stringify(this.leaderboard));
    }
    
    addScore(difficulty, time) {
        const score = {
            time: time,
            date: new Date().toLocaleDateString()
        };
        
        this.leaderboard[difficulty].push(score);
        
        // Sort by time (ascending - faster is better)
        this.leaderboard[difficulty].sort((a, b) => a.time - b.time);
        
        // Keep only top 10 scores
        if (this.leaderboard[difficulty].length > 10) {
            this.leaderboard[difficulty] = this.leaderboard[difficulty].slice(0, 10);
        }
        
        // Find rank of current score
        const rank = this.leaderboard[difficulty].findIndex(s => s.time === time && s.date === score.date) + 1;
        
        this.saveLeaderboard();
        return rank;
    }
    
    updateLeaderboardDisplay() {
        const scores = this.leaderboard[this.currentLeaderboardTab];
        const container = this.leaderboardList;
        
        if (scores.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666;">No scores yet</p>';
            return;
        }
        
        let html = '';
        scores.forEach((score, index) => {
            const isRecent = this.gameState === 'won' && score.time === this.timer;
            html += `
                <div class="score-entry ${isRecent ? 'current' : ''}">
                    <span class="score-rank">#${index + 1}</span>
                    <span class="score-time">${score.time}s</span>
                    <span class="score-date">${score.date}</span>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MinesweeperGame();
});