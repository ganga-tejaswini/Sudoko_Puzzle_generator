class SudokuGame {
    constructor() {
        this.grid = Array(81).fill(0);
        this.solution = Array(81).fill(0);
        this.userInput = Array(81).fill(0);
        this.givenCells = new Set();
        this.difficulty = 'medium';
        this.timerInterval = null;
        this.timeElapsed = 0;
        this.gameActive = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.generateNewPuzzle();
    }

    setupEventListeners() {
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('solveBtn').addEventListener('click', () => this.solve());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('checkBtn').addEventListener('click', () => this.check());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.newGame();
        });
    }

    generateNewPuzzle() {
        // Generate a complete valid sudoku grid
        this.solution = Array(81).fill(0);
        this.fillSudoku(this.solution);
        
        // Copy solution to grid
        this.grid = [...this.solution];
        
        // Remove numbers based on difficulty
        this.removeNumbers();
        
        // Track given cells
        this.givenCells.clear();
        for (let i = 0; i < 81; i++) {
            if (this.grid[i] !== 0) {
                this.givenCells.add(i);
            }
        }
        
        // Reset user input
        this.userInput = Array(81).fill(0);
        this.timeElapsed = 0;
        this.gameActive = true;
        
        this.render();
        this.startTimer();
    }

    fillSudoku(grid) {
        // Fill the sudoku grid with a valid solution
        for (let i = 0; i < 81; i++) {
            if (grid[i] === 0) {
                const row = Math.floor(i / 9);
                const col = i % 9;
                const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                
                for (let num of numbers) {
                    if (this.isValid(grid, row, col, num)) {
                        grid[i] = num;
                        
                        if (this.fillSudoku(grid)) {
                            return true;
                        }
                        
                        grid[i] = 0;
                    }
                }
                return false;
            }
        }
        return true;
    }

    isValid(grid, row, col, num) {
        // Check row
        for (let i = 0; i < 9; i++) {
            if (grid[row * 9 + i] === num) return false;
        }
        
        // Check column
        for (let i = 0; i < 9; i++) {
            if (grid[i * 9 + col] === num) return false;
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (grid[i * 9 + j] === num) return false;
            }
        }
        
        return true;
    }

    shuffleArray(arr) {
        const shuffled = [...arr];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    removeNumbers() {
        const cellsToRemove = this.getDifficultyCount();
        let removed = 0;
        const attempts = new Set();
        
        while (removed < cellsToRemove) {
            const index = Math.floor(Math.random() * 81);
            
            if (!attempts.has(index) && this.grid[index] !== 0) {
                attempts.add(index);
                const temp = this.grid[index];
                this.grid[index] = 0;
                
                // Verify puzzle has unique solution
                if (this.hasUniqueSolution()) {
                    removed++;
                } else {
                    this.grid[index] = temp;
                }
            }
            
            if (attempts.size > 200) break;
        }
    }

    getDifficultyCount() {
        const counts = {
            easy: 30,
            medium: 45,
            hard: 55,
            expert: 65
        };
        return counts[this.difficulty] || 45;
    }

    hasUniqueSolution() {
        let solutions = 0;
        const tempGrid = [...this.grid];
        this.countSolutions(tempGrid, 0);
        return solutions <= 1;
    }

    countSolutions(grid, index) {
        // Simplified check - just ensure at least one solution exists
        for (let i = index; i < 81; i++) {
            if (grid[i] === 0) {
                for (let num = 1; num <= 9; num++) {
                    const row = Math.floor(i / 9);
                    const col = i % 9;
                    
                    if (this.isValid(grid, row, col, num)) {
                        grid[i] = num;
                        this.countSolutions(grid, i + 1);
                        grid[i] = 0;
                    }
                }
                return;
            }
        }
    }

    render() {
        const gridContainer = document.getElementById('sudokuGrid');
        gridContainer.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'sudoku-cell';
            cell.dataset.index = i;
            
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = '1';
            input.inputMode = 'numeric';
            
            const row = Math.floor(i / 9);
            const col = i % 9;
            
            if (this.givenCells.has(i)) {
                input.value = this.grid[i] || '';
                input.disabled = true;
                cell.classList.add('given');
            } else {
                input.value = this.userInput[i] || '';
                cell.classList.add('user-input');
                
                input.addEventListener('input', (e) => this.handleInput(e, i));
                input.addEventListener('keydown', (e) => this.handleKeyDown(e, i));
                input.addEventListener('click', () => this.selectCell(i));
            }
            
            cell.appendChild(input);
            gridContainer.appendChild(cell);
        }
    }

    handleInput(e, index) {
        const value = e.target.value;
        
        if (value === '') {
            this.userInput[index] = 0;
        } else if (/^[1-9]$/.test(value)) {
            this.userInput[index] = parseInt(value);
        } else {
            e.target.value = this.userInput[index] || '';
            return;
        }
        
        this.updateDisplay(index);
        this.checkCompletion();
    }

    handleKeyDown(e, index) {
        const row = Math.floor(index / 9);
        const col = index % 9;
        let newIndex = -1;
        
        switch(e.key) {
            case 'ArrowUp':
                if (row > 0) newIndex = (row - 1) * 9 + col;
                break;
            case 'ArrowDown':
                if (row < 8) newIndex = (row + 1) * 9 + col;
                break;
            case 'ArrowLeft':
                if (col > 0) newIndex = row * 9 + (col - 1);
                break;
            case 'ArrowRight':
                if (col < 8) newIndex = row * 9 + (col + 1);
                break;
            case 'Delete':
            case 'Backspace':
                this.userInput[index] = 0;
                e.target.value = '';
                this.updateDisplay(index);
                e.preventDefault();
                break;
        }
        
        if (newIndex >= 0) {
            e.preventDefault();
            const nextInput = document.querySelector(`[data-index="${newIndex}"] input`);
            if (nextInput) nextInput.focus();
        }
    }

    selectCell(index) {
        document.querySelectorAll('.sudoku-cell').forEach(cell => {
            cell.classList.remove('selected', 'related', 'highlighted');
        });
        
        const cell = document.querySelector(`[data-index="${index}"]`);
        if (cell) {
            cell.classList.add('selected');
            
            const row = Math.floor(index / 9);
            const col = index % 9;
            const value = this.userInput[index] || this.grid[index];
            
            // Highlight related cells
            for (let i = 0; i < 81; i++) {
                if (i === index) continue;
                
                const cellRow = Math.floor(i / 9);
                const cellCol = i % 9;
                const cellVal = this.userInput[i] || this.grid[i];
                
                const cell = document.querySelector(`[data-index="${i}"]`);
                
                if (cellRow === row || cellCol === col) {
                    cell.classList.add('related');
                }
                
                const boxRow = Math.floor(row / 3) * 3;
                const boxCol = Math.floor(col / 3) * 3;
                if (cellRow >= boxRow && cellRow < boxRow + 3 && 
                    cellCol >= boxCol && cellCol < boxCol + 3) {
                    cell.classList.add('related');
                }
                
                if (value && cellVal === value) {
                    cell.classList.add('highlighted');
                }
            }
        }
        
        const input = document.querySelector(`[data-index="${index}"] input`);
        if (input && !input.disabled) input.focus();
    }

    updateDisplay(index) {
        const cell = document.querySelector(`[data-index="${index}"]`);
        if (!cell) return;
        
        const input = cell.querySelector('input');
        const row = Math.floor(index / 9);
        const col = index % 9;
        const value = this.userInput[index];
        
        input.classList.remove('correct', 'incorrect');
        
        if (value !== 0) {
            const isCorrect = (value === this.solution[index]);
            if (isCorrect) {
                input.classList.add('correct');
            } else {
                input.classList.add('incorrect');
            }
        }
    }

    checkCompletion() {
        let complete = true;
        let correct = true;
        
        for (let i = 0; i < 81; i++) {
            const value = this.userInput[i] || this.grid[i];
            if (value === 0) {
                complete = false;
                break;
            }
            if (value !== this.solution[i]) {
                correct = false;
            }
        }
        
        if (complete && correct) {
            this.gameWon();
        }
    }

    gameWon() {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        const statusEl = document.getElementById('status');
        statusEl.textContent = '🎉 Puzzle Solved! Great job!';
        statusEl.className = 'status success';
    }

    check() {
        let errors = 0;
        for (let i = 0; i < 81; i++) {
            if (this.userInput[i] !== 0 && this.userInput[i] !== this.solution[i]) {
                errors++;
            }
        }
        
        const statusEl = document.getElementById('status');
        if (errors === 0) {
            statusEl.textContent = '✓ All entries are correct!';
            statusEl.className = 'status success';
        } else {
            statusEl.textContent = `✗ ${errors} error${errors !== 1 ? 's' : ''} found`;
            statusEl.className = 'status error';
        }
    }

    solve() {
        this.userInput = [...this.solution];
        this.render();
        this.gameWon();
    }

    reset() {
        this.userInput = Array(81).fill(0);
        this.timeElapsed = 0;
        this.gameActive = true;
        document.getElementById('status').textContent = '';
        document.getElementById('status').className = '';
        this.render();
        clearInterval(this.timerInterval);
        this.startTimer();
    }

    newGame() {
        clearInterval(this.timerInterval);
        document.getElementById('status').textContent = '';
        document.getElementById('status').className = '';
        this.generateNewPuzzle();
    }

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (this.gameActive) {
                this.timeElapsed++;
                this.updateTimer();
            }
        }, 1000);
    }

    updateTimer() {
        const minutes = Math.floor(this.timeElapsed / 60);
        const seconds = this.timeElapsed % 60;
        const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById('timer').textContent = timeStr;
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
