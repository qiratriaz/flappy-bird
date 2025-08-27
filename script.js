// board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

// bird
let birdWidth = 34;
let birdHeight = 24;
let birdX = boardWidth / 8;
let birdY = boardHeight / 2;
let birdImg;

let bird = {
  x: birdX,
  y: birdY,
  width: birdWidth,
  height: birdHeight
};

// pipes
let pipeArray = [];
let pipeWidth = 64;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;
let topPipeImg;
let bottomPipeImg;

// physics
let velocityX = -2;   // pipe speed (left move)
let velocityY = 0;    // bird jump speed
let gravity = 0.5;    // smooth fall

// game
let gameOver = false;
let score = 0;
let lastScore = 0; // track score changes for sound
let highScore = 0; // track high score

// sounds
let bgMusic;
let flapSound;
let scoreSound;
let gameOverSound;
let soundEnabled = true;
let musicEnabled = true;

window.onload = function () {
  board = document.getElementById("board");
  board.width = boardWidth;
  board.height = boardHeight;
  context = board.getContext("2d");

  // bird image
  birdImg = new Image();
  birdImg.src = "Images/flappybird.png";

  // pipe images
  topPipeImg = new Image();
  topPipeImg.src = "Images/topPipe.png";
  bottomPipeImg = new Image();
  bottomPipeImg.src = "Images/topPipe.png";

  // sounds
  bgMusic = document.getElementById("bgMusic");
  flapSound = document.getElementById("flapSound");
  scoreSound = document.getElementById("scoreSound");
  gameOverSound = document.getElementById("gameOverSound");

  bottomPipeImg.onload = function () {
    requestAnimationFrame(update);
    setInterval(placePipes, 2000); // Increased from 1500ms to 2000ms for better spacing
  };

  // controls
  document.addEventListener("keydown", moveBird);
  document.addEventListener("touchstart", moveBird);
  
  // Load high score from localStorage
  highScore = localStorage.getItem('flappyBirdHighScore') || 0;
};

function update() {
  requestAnimationFrame(update);
  if (gameOver) return;

  context.clearRect(0, 0, board.width, board.height);

  // bird physics
  velocityY += gravity;
  bird.y = Math.max(bird.y + velocityY, 0);
  context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

  if (bird.y > board.height) {
    gameOver = true;
    playGameOverSound();
  }

  // draw pipes with enhanced rendering
  for (let i = 0; i < pipeArray.length; i++) {
    let pipe = pipeArray[i];
    pipe.x += velocityX;
    
    // Draw the pipe image
    context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

    if (!pipe.passed && bird.x > pipe.x + pipe.width) {
      score += 0.5;
      pipe.passed = true;
      
      // Play score sound when score increases
      if (Math.floor(score) > Math.floor(lastScore)) {
        playScoreSound();
        lastScore = score;
        
        // Update high score
        if (Math.floor(score) > highScore) {
          highScore = Math.floor(score);
          localStorage.setItem('flappyBirdHighScore', highScore);
        }
      }
    }

    if (detectCollision(bird, pipe)) {
      gameOver = true;
      playGameOverSound();
    }
  }

  // remove offscreen pipes
  while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
    pipeArray.shift();
  }

  // score display
  context.fillStyle = "white";
  context.font = "45px sans-serif";
  context.fillText(Math.floor(score), 10, 50);
  
  // high score display
  context.fillStyle = "gold";
  context.font = "20px sans-serif";
  context.fillText("Best: " + highScore, 10, 80);
  


  if (gameOver) {
    context.fillStyle = "red";
    context.font = "32px sans-serif";
    context.fillText("GAME OVER", 50, 120);
    context.fillStyle = "white";
    context.font = "20px sans-serif";
    context.fillText("Press SPACE to restart", 50, 150);
    
    // Show final score
    context.fillStyle = "yellow";
    context.font = "25px sans-serif";
    context.fillText("Score: " + Math.floor(score), 50, 180);
  }
}

function placePipes() {
  if (gameOver) return;

  // Improved pipe placement with better spacing
  let randomPipeY = pipeY - pipeHeight / 4 - Math.random() * (pipeHeight / 2);
  let openingSpace = board.height / 2.5; // Increased gap between pipes for easier gameplay

  // Create top pipe (hanging from top)
  let topPipe = {
    img: topPipeImg,
    x: pipeX,
    y: randomPipeY,
    width: pipeWidth,
    height: pipeHeight,
    passed: false,
    type: 'top' // Add type identifier
  };
  pipeArray.push(topPipe);

  // Create bottom pipe (standing from bottom)
  let bottomPipe = {
    img: bottomPipeImg,
    x: pipeX,
    y: randomPipeY + pipeHeight + openingSpace,
    width: pipeWidth,
    height: pipeHeight,
    passed: false,
    type: 'bottom' // Add type identifier
  };
  pipeArray.push(bottomPipe);
}

function moveBird(e) {
  if (
    e.code === "Space" ||
    e.code === "ArrowUp" ||
    e.code === "KeyX" ||
    e.type === "touchstart"
  ) {
    velocityY = -8; // jump stronger

    // play flap sound
    playFlapSound();

    // start background music on first jump
    if (bgMusic.paused && musicEnabled) {
      bgMusic.play().catch(() => {});
    }

    if (gameOver) {
      resetGame();
    }
  }
}

function resetGame() {
  bird.y = birdY;
  pipeArray = [];
  score = 0;
  lastScore = 0;
  gameOver = false;
  velocityY = 0;
  
  // Stop game over sound if playing
  gameOverSound.pause();
  gameOverSound.currentTime = 0;
}

function playFlapSound() {
  if (!soundEnabled) return;
  flapSound.currentTime = 0;
  flapSound.play().catch(() => {});
}

function playScoreSound() {
  if (!soundEnabled) return;
  scoreSound.currentTime = 0;
  scoreSound.play().catch(() => {});
}

function playGameOverSound() {
  if (!soundEnabled) return;
  gameOverSound.currentTime = 0;
  gameOverSound.play().catch(() => {});
}

// Audio control functions
function toggleMusic() {
  musicEnabled = !musicEnabled;
  if (musicEnabled) {
    if (!gameOver) bgMusic.play().catch(() => {});
  } else {
    bgMusic.pause();
  }
  updateAudioButton('🎵 Music', musicEnabled);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateAudioButton('🔊 Sound', soundEnabled);
}

function updateAudioButton(buttonText, enabled) {
  const button = event.target;
  button.textContent = buttonText + (enabled ? ' ON' : ' OFF');

  button.style.background = enabled ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 0, 0, 0.3)';
}

function detectCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
  //Agar yeh 4 conditions true hain to bird or pipe overlap horhe hain ... Wrna conditions true nhi hain to game continue hai
}
