// ====== WAVE SYSTEM CONFIG ======
const WAVE_CONFIG = {
    1: { chickCount: 5, speed: 2, direction: 'horizontal' },
    2: { chickCount: 7, speed: 2.5, direction: 'horizontal' },
    3: { chickCount: 9, speed: 2.5, direction: 'horizontal' },
    4: { chickCount: 11, speed: 3, direction: 'horizontal' },
    5: { chickCount: 13, speed: 3.5, direction: 'mixed' },
    6: { chickCount: 15, speed: 3.5, direction: 'mixed' },
    7: { chickCount: 17, speed: 4, direction: 'mixed' },
    8: { chickCount: 19, speed: 4.5, direction: 'mixed' },
    9: { chickCount: 21, speed: 5, direction: 'vertical,mixed' },
    10: { chickCount: 23, speed: 5.5, direction: 'vertical,mixed' }
};

const SKILL_LEVELS = {
    0: { title: '🔰 ผู้เริ่มต้น', detail: 'ต้องฝึกเพิ่มเติมครับ - ยังไม่ผ่านเวฟแรก' },
    1: { title: '🟢 มือสมัครเล่น', detail: 'ผ่านมา Wave 1-2 - ปรับปรุงฝีมือด่วน' },
    3: { title: '🟡 ผู้มีทักษะกลาง', detail: 'ผ่านมา Wave 3-4 - เริ่มมีฝีมือ' },
    5: { title: '🟠 ผู้มีทักษะสูง', detail: 'ผ่านมา Wave 5 - เกือบมือโปรแต่ยังไม่ใช่' },
    7: { title: '🔴 ผู้เชี่ยวชาญ', detail: 'ผ่านมา Wave 7 - โครตโหด แต่ยังไม่สุด' },
    10: { title: '👑 มาสเตอร์ - ตำนาน', detail: 'ผ่านมา Wave 10 ทั้งหมด - คุณเป็นตำนาน!' }
};

// ====== GAME VARIABLES ======
let lives = 3;
let gameOver = false;
let gameStarted = false;
let currentWave = 1;
let chickKilledInWave = 0;
let totalChicksInWave = 5;
let waveStarted = false;
let chicksSpawnedInWave = 0;

const gameArea = document.getElementById('gameArea');
const heartsDisplay = document.getElementById('hearts');
const gameOverScreen = document.getElementById('gameOverScreen');
const skillLevelDisplay = document.getElementById('skillLevel');
const skillDetailsDisplay = document.getElementById('skillDetails');
const waveReachedDisplay = document.getElementById('waveReached');
const startScreen = document.getElementById('startScreen');
const statusMessage = document.getElementById('statusMessage');
const waveDisplay = document.getElementById('wave');
const chickCounterDisplay = document.getElementById('chickCounter');

// Track all active chicks in current wave
let activeChicks = [];
let waveCompletionInterval = null;
let chickExitedInWave = 0;

// ====== UTILITY FUNCTIONS ======
function getGameBounds() {
    return {
        width: gameArea.clientWidth,
        height: gameArea.clientHeight
    };
}

function startGame() {
    startScreen.classList.add('hidden');
    initGame();
}

function initGame() {
    lives = 3;
    gameOver = false;
    gameStarted = true;
    currentWave = 1;
    chickKilledInWave = 0;
    chicksSpawnedInWave = 0;
    chickExitedInWave = 0;
    waveStarted = false;
    activeChicks = [];
    
    updateHearts();
    gameOverScreen.classList.remove('show');
    statusMessage.textContent = '';
    waveDisplay.textContent = currentWave;
    
    startWave();
}

// ====== WAVE MANAGEMENT ======
function startWave() {
    if (gameOver) return;
    
    // Clear previous interval
    if (waveCompletionInterval) {
        clearInterval(waveCompletionInterval);
        waveCompletionInterval = null;
    }
    
    const config = WAVE_CONFIG[currentWave];
    totalChicksInWave = config.chickCount;
    chickKilledInWave = 0;
    chicksSpawnedInWave = 0;
    chickExitedInWave = 0;
    waveStarted = true;
    
    // Clear previous wave's chicks
    activeChicks = [];
    const allChicks = document.querySelectorAll('.chick');
    allChicks.forEach(chick => chick.remove());
    
    // Show wave start message
    statusMessage.textContent = `🌊 Wave ${currentWave} เริ่มแล้ว! กดลูกไก่ ${totalChicksInWave} ตัว`;
    setTimeout(() => {
        if (waveStarted) statusMessage.textContent = '';
    }, 2000);
    
    updateChickCounter();
    
    // Spawn all chicks for this wave
    for (let i = 0; i < totalChicksInWave; i++) {
        setTimeout(() => {
            if (!gameOver && waveStarted) {
                spawnChick(config, i);
                chicksSpawnedInWave++;
            }
        }, i * 400); // Stagger spawn
    }
    
    // After all spawns complete, set flag
    setTimeout(() => {
        chicksSpawnedInWave = totalChicksInWave;
    }, (totalChicksInWave - 1) * 400 + 100);
    
    // Check wave completion periodically
    checkWaveCompletion();
}

function checkWaveCompletion() {
    // Clear any existing interval
    if (waveCompletionInterval) {
        clearInterval(waveCompletionInterval);
    }
    
    waveCompletionInterval = setInterval(() => {
        if (!waveStarted || gameOver) {
            clearInterval(waveCompletionInterval);
            waveCompletionInterval = null;
            return;
        }
        
        // Wave is complete if all chicks have spawned and
        // the number of clicks + exits covers the total chicks
        const totalHandled = chickKilledInWave + chickExitedInWave;
        if (chicksSpawnedInWave === totalChicksInWave && totalHandled >= totalChicksInWave) {
            clearInterval(waveCompletionInterval);
            waveCompletionInterval = null;
            completeWave();
        }
    }, 100);
}

function completeWave() {
    if (gameOver || !waveStarted) return;
    
    waveStarted = false;
    statusMessage.textContent = `✅ Wave ${currentWave} ผ่านแล้ว!`;
    
    if (currentWave < 10) {
        setTimeout(() => {
            if (!gameOver) {
                currentWave++;
                waveDisplay.textContent = currentWave;
                startWave();
            }
        }, 1500);
    } else {
        // All waves completed - Victory!
        setTimeout(() => {
            endGame(true);
        }, 1500);
    }
}

// ====== CHICK SPAWNING ======
function spawnChick(waveConfig, chickIndex) {
    if (gameOver || !waveStarted) return;

    const bounds = getGameBounds();
    
    // Create new chick element first
    const chickElement = document.createElement('div');
    chickElement.className = 'chick';
    chickElement.textContent = '🐤';
    chickElement.id = `chick-${currentWave}-${chickIndex}-${Date.now()}`;
    
    // Create chick data
    let chickData = createChickData(waveConfig, bounds, chickIndex);
    chickData.element = chickElement;
    chickData.id = chickElement.id; // Use same ID as element
    // Track whether this chick has entered the visible frame yet.
    // Only after entering the frame do we treat a subsequent move outside as an "exit".
    chickData.enteredFrame = false;
    // emoji size used for overlap checks
    const chickSize = 65;
    
    chickElement.style.left = chickData.x + 'px';
    chickElement.style.top = chickData.y + 'px';
    chickElement.style.display = 'block';
    
    gameArea.appendChild(chickElement);
    
    // Add to active chicks array
    activeChicks.push(chickData);
    
    // Update flip based on direction
    updateChickFlip(chickData);
    
    // Animate chick movement
    const duration = 4000 + Math.random() * 3000; // 4-7 seconds
    const startTime = Date.now();
    
    const moveChick = () => {
        if (gameOver || !waveStarted || !chickData.element.parentElement) return;

        const elapsed = Date.now() - startTime;

        if (elapsed < duration) {
            chickData.x += chickData.directionX * chickData.speed;
            chickData.y += chickData.directionY * chickData.speed;

            chickData.element.style.left = chickData.x + 'px';
            chickData.element.style.top = chickData.y + 'px';

            updateChickFlip(chickData);

            // If the chick hasn't yet entered the visible area, check for entry.
            const isPartiallyInside = (
                chickData.x + chickSize > 0 &&
                chickData.x < bounds.width &&
                chickData.y + chickSize > 0 &&
                chickData.y < bounds.height
            );

            if (!chickData.enteredFrame && isPartiallyInside) {
                chickData.enteredFrame = true;
            }

            // Only treat as exit after the chick has entered the frame once.
            const isOutOfBoundsAfterEntry = chickData.enteredFrame && (
                chickData.x + chickSize < 0 ||
                chickData.x > bounds.width ||
                chickData.y + chickSize < 0 ||
                chickData.y > bounds.height
            );

            if (isOutOfBoundsAfterEntry) {
                handleChickExit(chickData);
            } else {
                requestAnimationFrame(moveChick);
            }
        } else {
            // Timeout - chick exits (if it had entered or simply timed out)
            handleChickExit(chickData);
        }
    };

    requestAnimationFrame(moveChick);
}

function createChickData(waveConfig, bounds, chickIndex) {
    let chickData = {};
    
    if (waveConfig.direction === 'horizontal') {
        // Left to right or right to left
        const isFromLeft = Math.random() > 0.5;
        chickData = {
            x: isFromLeft ? -80 : bounds.width + 20,
            y: Math.random() * (bounds.height - 100) + 20,
            directionX: isFromLeft ? 1 : -1,
            directionY: 0,
            speed: waveConfig.speed + (Math.random() - 0.5) * 0.5,
            type: 'horizontal'
        };
    } else if (waveConfig.direction === 'vertical') {
        // Top to bottom or bottom to top
        const isFromTop = Math.random() > 0.5;
        chickData = {
            x: Math.random() * (bounds.width - 80) + 20,
            y: isFromTop ? -80 : bounds.height + 20,
            directionX: (Math.random() - 0.5) * 0.3,
            directionY: isFromTop ? 1 : -1,
            speed: waveConfig.speed + (Math.random() - 0.5) * 0.5,
            type: 'vertical'
        };
    } else { // mixed
        // 70% horizontal, 30% vertical
        if (Math.random() > 0.3) {
            const isFromLeft = Math.random() > 0.5;
            chickData = {
                x: isFromLeft ? -80 : bounds.width + 20,
                y: Math.random() * (bounds.height - 100) + 20,
                directionX: isFromLeft ? 1 : -1,
                directionY: 0,
                speed: waveConfig.speed + (Math.random() - 0.5) * 0.5,
                type: 'horizontal'
            };
        } else {
            const isFromTop = Math.random() > 0.5;
            chickData = {
                x: Math.random() * (bounds.width - 80) + 20,
                y: isFromTop ? -80 : bounds.height + 20,
                directionX: (Math.random() - 0.5) * 0.3,
                directionY: isFromTop ? 1 : -1,
                speed: waveConfig.speed + (Math.random() - 0.5) * 0.5,
                type: 'vertical'
            };
        }
    }
    
    return chickData;
}

function updateChickFlip(chickData) {
    if (chickData.element) {
        if (chickData.directionX > 0) {
            chickData.element.style.transform = 'scaleX(1)';
        } else if (chickData.directionX < 0) {
            chickData.element.style.transform = 'scaleX(-1)';
        }
    }
}

// ====== CHICK EXIT HANDLING ======
function handleChickExit(chickData) {
    if (gameOver || !waveStarted) return;

    // Remove element from DOM
    if (chickData.element && chickData.element.parentElement) {
        chickData.element.remove();
    }
    
    // Remove from active array by checking element reference
    const chickIndex = activeChicks.findIndex(c => c.element === chickData.element);
    if (chickIndex !== -1) {
        activeChicks.splice(chickIndex, 1);
    }
    
    // Count as an exited chick for wave completion
    chickExitedInWave++;

    lives--;
    
    // Show exit message
    statusMessage.textContent = '⚠️ ลูกไก่หลบออกไปแล้ว!';
    setTimeout(() => {
        if (statusMessage.textContent === '⚠️ ลูกไก่หลบออกไปแล้ว!') {
            statusMessage.textContent = '';
        }
    }, 1200);

    updateHearts();

    if (lives <= 0) {
        // Game Over - Lives finished
        endGame(false);
        return;
    }
    
    // Continue game - let wave completion check handle progression
}

// ====== CLICK HANDLING ======
gameArea.addEventListener('click', function(e) {
    if (gameOver || !gameStarted || !waveStarted) return;
    
    // Check if clicked on a chick
    if (e.target.classList.contains('chick')) {
        const clickedChick = e.target;
        
        // Find corresponding chick data
        const chickIndex = activeChicks.findIndex(c => c.element === clickedChick);
        
        if (chickIndex !== -1) {
            const chickData = activeChicks[chickIndex];
            
            chickKilledInWave++;
            updateChickCounter();
            
            // Remove clicked chick
            clickedChick.remove();
            activeChicks.splice(chickIndex, 1);
            
            playClickEffect(chickData.x, chickData.y);

            // Check if wave complete
            if (chickKilledInWave >= totalChicksInWave) {
                completeWave();
            }
        }
    }
});

// ====== VISUAL EFFECTS ======
function playClickEffect(x, y) {
    const effect = document.createElement('div');
    effect.style.position = 'absolute';
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';
    effect.style.fontSize = '40px';
    effect.textContent = '✓';
    effect.style.color = '#FFD700';
    effect.style.fontWeight = 'bold';
    effect.style.pointerEvents = 'none';
    effect.style.animation = 'floatUp 0.8s ease-out forwards';
    effect.style.textShadow = '2px 2px 0px #333';
    gameArea.appendChild(effect);

    setTimeout(() => effect.remove(), 800);
}

function updateHearts() {
    let displayHearts = '';
    for (let i = 0; i < lives; i++) {
        displayHearts += '❤️';
    }
    heartsDisplay.textContent = displayHearts || '💔'; // Show broken heart if no lives
}

function updateChickCounter() {
    const handled = chickKilledInWave + chickExitedInWave;
    chickCounterDisplay.textContent = `${handled}/${totalChicksInWave}`;
}

// ====== GAME END ======
function endGame(allWavesCompleted) {
    gameOver = true;
    gameStarted = false;
    waveStarted = false;
    
    // Remove all chick elements
    const allChicks = document.querySelectorAll('.chick');
    allChicks.forEach(chick => chick.remove());

    // Show game over screen
    waveReachedDisplay.textContent = currentWave;
    displaySkillLevel(allWavesCompleted);
    
    setTimeout(() => {
        gameOverScreen.classList.add('show');
    }, 500);
}

function displaySkillLevel(allWavesCompleted) {
    let skillInfo = SKILL_LEVELS[0];
    
    if (allWavesCompleted) {
        skillInfo = SKILL_LEVELS[10];
    } else if (currentWave >= 7) {
        skillInfo = SKILL_LEVELS[7];
    } else if (currentWave >= 5) {
        skillInfo = SKILL_LEVELS[5];
    } else if (currentWave >= 3) {
        skillInfo = SKILL_LEVELS[3];
    } else if (currentWave >= 1) {
        skillInfo = SKILL_LEVELS[1];
    }

    skillLevelDisplay.textContent = skillInfo.title;
    skillDetailsDisplay.textContent = skillInfo.detail;
}

function restartGame() {
    gameOverScreen.classList.remove('show');
    startScreen.classList.remove('hidden');
    gameStarted = false;
}

// ====== ANIMATIONS ======
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-50px);
        }
    }
`;
document.head.appendChild(style);

// ====== INITIALIZE ======
window.addEventListener('load', function() {
    startScreen.classList.remove('hidden');
});
