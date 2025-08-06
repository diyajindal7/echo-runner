const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let player = { x: canvas.width / 2, y: canvas.height / 2, r: 10, speed: 4 };
let echoRadius = 0;
let echoActive = false;
let echoDuration = 500;
let echoStartTime = 0;

let exit = { x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: 15 };
let enemies = [];
let crystals = [];

let score = 0;
let timer = 7;
let lastTime = Date.now();
let level = 1;
let gameOver = false;

function spawnEnemies(num) {
  enemies = [];
  for (let i = 0; i < num; i++) {
    enemies.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 12,
      speedX: (Math.random() - 0.5) * 2,
      speedY: (Math.random() - 0.5) * 2
    });
  }
}

function spawnCrystals(num) {
  crystals = [];
  for (let i = 0; i < num; i++) {
    crystals.push({
      x: Math.random() * (canvas.width - 30) + 15,
      y: Math.random() * (canvas.height - 30) + 15,
      r: 8
    });
  }
}

function drawDarkness() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPlayer() {
  ctx.fillStyle = "lime";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fill();
}

function drawExit() {
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(exit.x, exit.y, exit.r, 0, Math.PI * 2);
  ctx.fill();
}

function drawEnemies() {
  ctx.fillStyle = "red";
  enemies.forEach(e => {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCrystals() {
  ctx.fillStyle = "cyan";
  crystals.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function sendEcho() {
  echoActive = true;
  echoStartTime = Date.now();
  echoRadius = 0;
}

function update() {
  if (gameOver) return;

  // Player movement
  if (keys["ArrowUp"] || keys["w"]) player.y -= player.speed;
  if (keys["ArrowDown"] || keys["s"]) player.y += player.speed;
  if (keys["ArrowLeft"] || keys["a"]) player.x -= player.speed;
  if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;

  // Keep player in bounds
  player.x = Math.max(player.r, Math.min(canvas.width - player.r, player.x));
  player.y = Math.max(player.r, Math.min(canvas.height - player.r, player.y));

  // Enemy movement
  enemies.forEach(e => {
    e.x += e.speedX;
    e.y += e.speedY;
    if (e.x - e.r < 0 || e.x + e.r > canvas.width) e.speedX *= -1;
    if (e.y - e.r < 0 || e.y + e.r > canvas.height) e.speedY *= -1;

    // Check collision with player
    let dx = player.x - e.x;
    let dy = player.y - e.y;
    if (Math.sqrt(dx * dx + dy * dy) < player.r + e.r) {
      gameOver = true;
    }
  });

  // Check crystal collection
  crystals = crystals.filter(c => {
    let dx = player.x - c.x;
    let dy = player.y - c.y;
    if (Math.sqrt(dx * dx + dy * dy) < player.r + c.r) {
      timer += 3;
      return false;
    }
    return true;
  });

  // Check exit reach
  let dx = player.x - exit.x;
  let dy = player.y - exit.y;
  if (Math.sqrt(dx * dx + dy * dy) < player.r + exit.r) {
    score++;
    level++;
    timer = 7 - Math.min(level, 5); // Shorter time as levels increase
    resetGame();
  }

  // Echo logic
  if (echoActive) {
    echoRadius += 10;
    if (Date.now() - echoStartTime > echoDuration) {
      echoActive = false;
    }
  }

  // Timer logic
  let now = Date.now();
  if (now - lastTime >= 1000) {
    timer--;
    lastTime = now;
    if (timer <= 0) {
      gameOver = true;
    }
  }
}

function render() {
  // Fill everything with darkness
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Create "light hole" around player
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  let gradient = ctx.createRadialGradient(player.x, player.y, 0, player.x, player.y, 100);
  gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Echo effect
  if (echoActive) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(player.x, player.y, echoRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Echo ring visual
    let alpha = 1 - (Date.now() - echoStartTime) / echoDuration;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(player.x, player.y, echoRadius, 0, Math.PI * 2);
    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 4;
    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 20;
    ctx.stroke();
    ctx.restore();
  }

  // Draw game objects
  drawExit();
  drawEnemies();
  drawCrystals();
  drawPlayer();

  // HUD
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);
  ctx.fillText("Time: " + timer, 20, 60);
  ctx.fillText("Level: " + level, 20, 90);

  // Game Over
  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "50px Arial";
    ctx.fillText("GAME OVER", canvas.width / 2 - 150, canvas.height / 2);
  }
}


function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

let keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.code === "Space") sendEcho();
});
window.addEventListener("keyup", (e) => keys[e.key] = false);

function resetGame() {
  player.x = canvas.width / 2;
  player.y = canvas.height / 2;
  exit.x = Math.random() * (canvas.width - 30) + 15;
  exit.y = Math.random() * (canvas.height - 30) + 15;
  spawnEnemies(level); // More enemies as you progress
  spawnCrystals(2);    // Always 2 crystals
}

resetGame();
gameLoop();
