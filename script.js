// GAME VARIABLES

let currentPlayer = 'X';
let board = ['', '', '', '', '', '', '', '', ''];

let scoreX = 0;
let scoreO = 0;

let gameMode = 'friend';
let gameActive = true;
let matchOver = false;

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    [0, 4, 8],
    [2, 4, 6]
];

const cells = document.querySelectorAll('.cell');


// START GAME

function startGame(mode) {

    gameMode = mode;

    document.getElementById('welcomeScreen').classList.remove('active');
    document.getElementById('gameScreen').classList.add('active');

    document.getElementById('playerOneName').textContent = 'PLAYER X';

    document.getElementById('playerTwoName').textContent =
        mode === 'computer' ? 'COMPUTER O' : 'PLAYER O';

    newMatch();
}


// GO BACK HOME

function goHome() {

    document.getElementById('gameScreen').classList.remove('active');
    document.getElementById('welcomeScreen').classList.add('active');

}


// CELL CLICK EVENT

cells.forEach(cell => {

    cell.addEventListener('click', () => {

        const index = Number(cell.dataset.index);

        if (!gameActive || board[index] !== '') {
            return;
        }

        if (gameMode === 'computer' && currentPlayer === 'O') {
            return;
        }

        makeMove(index);

    });

});


// MAKE A MOVE

function makeMove(index) {

    if (!gameActive || board[index] !== '') {
        return;
    }

    board[index] = currentPlayer;

    cells[index].textContent = currentPlayer;

    cells[index].classList.add(
        currentPlayer === 'X' ? 'x' : 'o'
    );

    cells[index].disabled = true;

    checkGameResult();

}


// CHECK WIN OR DRAW

function checkGameResult() {

    let winningCombination = null;

    for (let combination of winningCombinations) {

        const [a, b, c] = combination;

        if (
            board[a] !== '' &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {

            winningCombination = combination;
            break;

        }

    }


    // IF SOMEONE WINS THE ROUND

    if (winningCombination) {

        winningCombination.forEach(index => {
            cells[index].classList.add('winning');
        });

        gameActive = false;

        if (currentPlayer === 'X') {
            scoreX++;
        } else {
            scoreO++;
        }

        updateScore();


        // CHECK IF SOMEONE REACHES 5 POINTS

        if (scoreX >= 5 || scoreO >= 5) {

            matchOver = true;

            const winner = scoreX === 5
                ? (gameMode === 'computer' ? 'You' : 'Blue Player')
                : (gameMode === 'computer' ? 'Computer' : 'Red Player');

            document.getElementById('turnIndicator').textContent =
                winner + ' wins the match! 🎉';

            document.getElementById('resultMessage').textContent =
                'Congratulations! You won TRIXO!';

            // AUTOMATICALLY START A NEW MATCH

            setTimeout(() => {
                newMatch();
            }, 2500);

        } else {

            document.getElementById('turnIndicator').textContent =
                currentPlayer === 'X'
                    ? 'Blue Player wins the round!'
                    : (gameMode === 'computer'
                        ? 'Computer wins the round!'
                        : 'Red Player wins the round!');

            document.getElementById('resultMessage').textContent =
                'Round complete! 🎉';

            // AUTOMATICALLY START NEXT ROUND

            setTimeout(() => {
                resetRound();
            }, 1500);

        }

        return;

    }


    // IF THE ROUND IS A DRAW

    if (!board.includes('')) {

        gameActive = false;

        document.getElementById('turnIndicator').textContent =
            "It's a draw!";

        document.getElementById('resultMessage').textContent =
            'Good game! Try again.';

        // AUTOMATICALLY START NEXT ROUND

        setTimeout(() => {
            resetRound();
        }, 1500);

        return;

    }


    // SWITCH PLAYER

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

    updateTurn();


    // COMPUTER MOVE

    if (gameMode === 'computer' && currentPlayer === 'O') {

        setTimeout(computerMove, 600);

    }

}


// SMART COMPUTER MOVE USING MINIMAX

function computerMove() {

    if (!gameActive || matchOver) {
        return;
    }

    let bestScore = -Infinity;
    let bestMove = null;

    for (let i = 0; i < 9; i++) {

        if (board[i] === '') {

            board[i] = 'O';

            let score = minimax(board, 0, false);

            board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }

        }

    }

    if (bestMove !== null) {
        makeMove(bestMove);
    }

}


// MINIMAX ALGORITHM

function minimax(currentBoard, depth, isMaximizing) {

    const result = getWinner(currentBoard);

    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (result === 'draw') return 0;

    if (isMaximizing) {

        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === '') {

                currentBoard[i] = 'O';

                let score = minimax(currentBoard, depth + 1, false);

                currentBoard[i] = '';

                bestScore = Math.max(score, bestScore);

            }

        }

        return bestScore;

    } else {

        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === '') {

                currentBoard[i] = 'X';

                let score = minimax(currentBoard, depth + 1, true);

                currentBoard[i] = '';

                bestScore = Math.min(score, bestScore);

            }

        }

        return bestScore;

    }

}


// CHECK WINNER FOR AI

function getWinner(currentBoard) {

    for (let combination of winningCombinations) {

        const [a, b, c] = combination;

        if (
            currentBoard[a] !== '' &&
            currentBoard[a] === currentBoard[b] &&
            currentBoard[b] === currentBoard[c]
        ) {

            return currentBoard[a];

        }

    }

    if (!currentBoard.includes('')) {
        return 'draw';
    }

    return null;

}


// UPDATE SCOREBOARD

function updateScore() {

    document.getElementById('scoreX').textContent = scoreX;
    document.getElementById('scoreO').textContent = scoreO;

}


// UPDATE TURN

function updateTurn() {

    const indicator = document.getElementById('turnIndicator');

    if (currentPlayer === 'X') {

        indicator.textContent = 'Blue Player\'s Turn (X)';

    } else {

        indicator.textContent =
            gameMode === 'computer'
                ? "Computer's Turn (O)"
                : "Red Player's Turn (O)";

    }

}


// RESET ROUND

function resetRound() {

    if (matchOver) {
        return;
    }

    board = ['', '', '', '', '', '', '', '', ''];

    currentPlayer = 'X';
    gameActive = true;

    cells.forEach(cell => {

        cell.textContent = '';
        cell.className = 'cell';
        cell.disabled = false;

    });

    document.getElementById('resultMessage').textContent = '';

    updateTurn();

}


// START NEW MATCH

function newMatch() {

    scoreX = 0;
    scoreO = 0;

    matchOver = false;

    updateScore();

    resetRound();

}