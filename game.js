const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let lives = 3;
let level = 1;
let gameOver = false;

const player = {
  x: 230,
  y: 230,
  size: 25,
  speed: 5,
  color: "#22d3ee"
};

let keys = {};

let enemies = [];
let orbs = [];

function createEnemy() {
  enemies.push({
    x: Math.random() * 470,
    y: Math.random() * 470,
    size: 25,
    speedX: (Math.random() - 0.5) * (3 + level),
    speedY: (Math.random() - 0.5) * (3 + level),
    color: "#ef4444"
  });
}

function createOrb() {
  orbs.push({
    x: Math.random() * 470,
    y: Math.random() * 470,
    size: 15,
    color: "#22c55e"
  });
}

function startGame() {
  enemies = [];
  orbs = [];
  score = 0;
  lives = 3;
  level = 1;
  gameOver = false;

  player.x = 230;
  player.y = 230;

  for (let i = 0; i < 4; i++) {
    createEnemy();
  }

  createOrb();
  updateStats();
  gameLoop();
}

function updateStats() {
  document.getElementById("score").innerText = score;
  document.getElementById("lives").innerText = lives;
  document.getElementById("level").innerText = level;
}

function drawPlayer() {
  ctx.fillStyle = player.color;
  ctx.shadowBlur = 20;
  ctx.shadowColor = player.color;
  ctx.fillRect(player.x, player.y, player.size, player.size);
  ctx.shadowBlur = 0;
}

function drawEnemies() {
  enemies.forEach(enemy => {
    ctx.fillStyle = enemy.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);
    ctx.shadowBlur = 0;
  });
}

function drawOrbs() {
  orbs.forEach(orb => {
    ctx.fillStyle = orb.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = orb.color;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function movePlayer() {
  if (keys["ArrowUp"] || keys["w"]) player.y -= player.speed;
  if (keys["ArrowDown"] || keys["s"]) player.y += player.speed;
  if (keys["ArrowLeft"] || keys["a"]) player.x -= player.speed;
  if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.y < 0) player.y = 0;
  if (player.x + player.size > canvas.width) player.x = canvas.width - player.size;
  if (player.y + player.size > canvas.height) player.y = canvas.height - player.size;
}

function moveEnemies() {
  enemies.forEach(enemy => {
    enemy.x += enemy.speedX;
    enemy.y += enemy.speedY;

    if (enemy.x <= 0 || enemy.x + enemy.size >= canvas.width) {
      enemy.speedX *= -1;
    }

    if (enemy.y <= 0 || enemy.y + enemy.size >= canvas.height) {
      enemy.speedY *= -1;
    }
  });
}

function isColliding(a, b) {
  return (
    a.x < b.x + b.size &&
    a.x + a.size > b.x &&
    a.y < b.y + b.size &&
    a.y + a.size > b.y
  );
}

function checkCollisions() {
  enemies.forEach(enemy => {
    if (isColliding(player, enemy)) {
      lives--;
      player.x = 230;
      player.y = 230;

      if (lives <= 0) {
        gameOver = true;
      }

      updateStats();
    }
  });

  orbs.forEach((orb, index) => {
    let orbBox = {
      x: orb.x - orb.size,
      y: orb.y - orb.size,
      size: orb.size * 2
    };

    if (isColliding(player, orbBox)) {
      score += 10;
      orbs.splice(index, 1);
      createOrb();

      if (score % 50 === 0) {
        level++;
        createEnemy();
      }

      updateStats();
    }
  });
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "40px Arial";
  ctx.fillText("GAME OVER", 130, 230);

  ctx.font = "20px Arial";
  ctx.fillText("Final Score: " + score, 185, 270);
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  movePlayer();
  moveEnemies();

  drawOrbs();
  drawPlayer();
  drawEnemies();

  checkCollisions();

  if (gameOver) {
    drawGameOver();
    return;
  }

  requestAnimationFrame(gameLoop);
}

function restartGame() {
  startGame();
}

document.addEventListener("keydown", function(event) {
  keys[event.key] = true;
});

document.addEventListener("keyup", function(event) {
  keys[event.key] = false;
});

startGame();