const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const highscoreDisplay = document.getElementById('highscore-display');
const startBtn = document.getElementById('start-btn');
const target = document.getElementById('target');
const gameArea = document.getElementById('game-area');
const gameOverOverlay = document.getElementById('game-over-overlay');
const finalScoreDisplay = document.getElementById('final-score');
const finalHighscoreDisplay = document.getElementById('final-highscore');
const restartBtn = document.getElementById('restart-btn');

let score = 0;
let timeLeft = 15;
let timerId = null;
let isPlaying = false;

// Attractive colors palette
const targetColors = [
    { color: '#a855f7', shadow: 'rgba(168, 85, 247, 0.6)' }, // Purple
    { color: '#06b6d4', shadow: 'rgba(6, 182, 212, 0.6)' }, // Cyan
    { color: '#3b82f6', shadow: 'rgba(59, 130, 246, 0.6)' }, // Blue
    { color: '#ec4899', shadow: 'rgba(236, 72, 153, 0.6)' }, // Pink
    { color: '#f97316', shadow: 'rgba(249, 115, 22, 0.6)' }, // Orange
    { color: '#84cc16', shadow: 'rgba(132, 204, 22, 0.6)' }, // Lime
    { color: '#ef4444', shadow: 'rgba(239, 68, 68, 0.6)' }  // Red
];

// Initialize high score from local storage
let highScore = localStorage.getItem('reactionHighScore') || 0;
highscoreDisplay.textContent = highScore;

// Start game event listener
startBtn.addEventListener('click', startGame);

// Target click event listener. 
// Using 'mousedown' instead of 'click' feels more responsive for a reaction game.
target.addEventListener('mousedown', (e) => {
    // Prevent default to avoid any selection/dragging issues
    e.preventDefault();
    if (!isPlaying) return;
    
    score++;
    scoreDisplay.textContent = score;
    moveTarget();
});

// Restart game event listener
restartBtn.addEventListener('click', () => {
    gameOverOverlay.classList.add('hidden');
    startGame();
});

function startGame() {
    score = 0;
    timeLeft = 15;
    isPlaying = true;
    
    scoreDisplay.textContent = score;
    timeDisplay.textContent = `${timeLeft}s`;
    
    startBtn.classList.add('hidden');
    target.classList.remove('hidden');
    
    moveTarget();
    
    timerId = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = `${timeLeft}s`;
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function endGame() {
    isPlaying = false;
    clearInterval(timerId);
    
    target.classList.add('hidden');
    
    // Update high score if necessary
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('reactionHighScore', highScore);
        highscoreDisplay.textContent = highScore;
    }
    
    finalScoreDisplay.textContent = score;
    finalHighscoreDisplay.textContent = highScore;
    
    gameOverOverlay.classList.remove('hidden');
}

function moveTarget() {
    const areaRect = gameArea.getBoundingClientRect();
    const targetSize = target.offsetWidth || 60; // fallback to 60 if not yet rendered
    
    // Calculate max positions to keep target fully inside the game area
    const maxX = areaRect.width - targetSize;
    const maxY = areaRect.height - targetSize;
    
    // Generate random positions
    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);
    
    target.style.left = `${randomX}px`;
    target.style.top = `${randomY}px`;
    
    // Change color randomly
    const randomColorObj = targetColors[Math.floor(Math.random() * targetColors.length)];
    target.style.backgroundColor = randomColorObj.color;
    target.style.boxShadow = `0 0 15px ${randomColorObj.shadow}, inset 0 0 10px rgba(255,255,255,0.4)`;
}