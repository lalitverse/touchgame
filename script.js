document.addEventListener('DOMContentLoaded', () => {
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
    let gameTimerId = null;
    let targetMoveTimerId = null;
    let isPlaying = false;
    let currentTargetSize = 60; // Initial size
    const AUTOMATIC_MOVE_INTERVAL = 1000; // MS for auto movement

    // Predefined attractive colors palette
    const targetColors = [
        { color: '#a855f7', shadow: 'rgba(168, 85, 247, 0.6)' }, // Purple
        { color: '#3b82f6', shadow: 'rgba(59, 130, 246, 0.6)' }, // Blue
        { color: '#06b6d4', shadow: 'rgba(6, 182, 212, 0.6)' }, // Cyan
        { color: '#ec4899', shadow: 'rgba(236, 72, 153, 0.6)' }, // Pink
        { color: '#f97316', shadow: 'rgba(249, 115, 22, 0.6)' }, // Orange
        { color: '#84cc16', shadow: 'rgba(132, 204, 22, 0.6)' }, // Lime
        { color: '#ef4444', shadow: 'rgba(239, 68, 68, 0.6)' }, // Red
        { color: '#eab308', shadow: 'rgba(234, 179, 8, 0.6)' }  // Yellow
    ];

    // Safe retrieval of high score from local storage (safe against strict browser settings/iframes)
    let highScore = 0;
    try {
        highScore = parseInt(localStorage.getItem('reactionHighScore')) || 0;
    } catch (error) {
        console.warn("Local storage is disabled or unavailable. High score will not be saved across sessions.");
    }
    highscoreDisplay.textContent = highScore;

    startBtn.addEventListener('click', startGame);

    // Using mousedown for faster reaction time, and standardizing touches
    target.addEventListener('mousedown', handleTargetHit);
    
    // Add touch support securely without blocking page scrolling globally
    target.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent double firing from touch + mouse events
        handleTargetHit();
    }, { passive: false });

    restartBtn.addEventListener('click', () => {
        gameOverOverlay.classList.add('hidden');
        startGame();
    });

    function handleTargetHit() {
        if (!isPlaying) return;
        
        score++;
        scoreDisplay.textContent = score;
        
        // Randomly change size within limits (40px to 80px)
        currentTargetSize = Math.floor(Math.random() * (80 - 40 + 1)) + 40;
        target.style.width = `${currentTargetSize}px`;
        target.style.height = `${currentTargetSize}px`;
        
        moveTarget();
        resetTargetMoveTimer(); // Reset the auto-movement so it doesn't move right after click
    }

    function startGame() {
        // Full Reset of the Game State
        score = 0;
        timeLeft = 15;
        isPlaying = true;
        
        scoreDisplay.textContent = score;
        timeDisplay.textContent = `${timeLeft}s`;
        
        currentTargetSize = 60;
        target.style.width = `${currentTargetSize}px`;
        target.style.height = `${currentTargetSize}px`;
        
        startBtn.classList.add('hidden');
        target.classList.remove('hidden');
        
        moveTarget();
        resetTargetMoveTimer();
        
        gameTimerId = setInterval(() => {
            timeLeft--;
            timeDisplay.textContent = `${timeLeft}s`;
            
            if (timeLeft <= 0) {
                endGame();
            }
        }, 1000);
    }

    function endGame() {
        isPlaying = false;
        clearInterval(gameTimerId);
        clearInterval(targetMoveTimerId);
        
        target.classList.add('hidden');
        
        if (score > highScore) {
            highScore = score;
            try {
                localStorage.setItem('reactionHighScore', highScore);
            } catch (error) {
                // Ignore if unavailable
            }
            highscoreDisplay.textContent = highScore;
        }
        
        finalScoreDisplay.textContent = score;
        finalHighscoreDisplay.textContent = highScore;
        
        gameOverOverlay.classList.remove('hidden');
    }

    function resetTargetMoveTimer() {
        clearInterval(targetMoveTimerId);
        targetMoveTimerId = setInterval(() => {
            if(isPlaying) {
                moveTarget();
            }
        }, AUTOMATIC_MOVE_INTERVAL);
    }

    function moveTarget() {
        const areaRect = gameArea.getBoundingClientRect();
        
        // Subtract target size and buffer to ensure it never exceeds boundaries
        const buffer = 10; 
        const maxX = Math.max(0, areaRect.width - currentTargetSize - buffer);
        const maxY = Math.max(0, areaRect.height - currentTargetSize - buffer);
        
        // Ensure starting point is offset by buffer/2 so it's safely inside
        const randomX = Math.floor(Math.random() * maxX) + (buffer / 2);
        const randomY = Math.floor(Math.random() * maxY) + (buffer / 2);
        
        target.style.left = `${randomX}px`;
        target.style.top = `${randomY}px`;
        
        // Shape animation: Morph between circle and slightly rounded square
        // Border radius between 35% and 50%
        const randomBorderRadius = Math.floor(Math.random() * 15) + 35;
        const inverseRadius = 50 - (randomBorderRadius - 35);
        target.style.borderRadius = `${randomBorderRadius}% ${inverseRadius}% ${randomBorderRadius}% ${inverseRadius}%`;

        // Apply new color from predefined palette
        const randomColorObj = targetColors[Math.floor(Math.random() * targetColors.length)];
        target.style.backgroundColor = randomColorObj.color;
        target.style.boxShadow = `0 0 20px ${randomColorObj.shadow}, inset 0 0 10px rgba(255,255,255,0.4)`;
    }
});