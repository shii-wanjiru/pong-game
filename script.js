const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const playerScoreText = document.getElementById("player-score");
const computerScoreText = document.getElementById("computer-score");

const paddleWidth = 12;
const paddleHeight = 90;

const player = {
  x: 24,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight
};

const computer = {
  x: canvas.width - 36,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight
};

const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 9,
  vx: 5,
  vy: 3
};

const keys = new Set();
let playerScore = 0;
let computerScore = 0;
let waitingToServe = true;

function serve(direction = 1) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.vx = 5 * direction;
  ball.vy = Math.random() * 4 - 2;
  waitingToServe = false;
}

// Mouse control: move the left paddle to the pointer's vertical position.
canvas.addEventListener("pointermove", (event) => {
  const bounds = canvas.getBoundingClientRect();
  const scaleY = canvas.height / bounds.height;
  player.y = (event.clientY - bounds.top) * scaleY - player.height / 2;
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
});

canvas.addEventListener("pointerdown", () => serve());

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
  keys.add(event.key);
  if (event.key === " ") serve();
});

window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());

function update() {
  // Arrow-key control for the player.
  if (keys.has("ArrowUp")) player.y -= 6;
  if (keys.has("ArrowDown")) player.y += 6;
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

  // Simple computer paddle that follows the ball, but at limited speed.
  const targetY = ball.y - computer.height / 2;
  const difference = targetY - computer.y;
  computer.y += Math.max(-4, Math.min(4, difference));
  computer.y = Math.max(0, Math.min(canvas.height - computer.height, computer.y));

  if (waitingToServe) return;

  ball.x += ball.vx;
  ball.y += ball.vy;

  // Bounce off the top and bottom walls.
  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
    ball.vy *= -1;
  }

  // Check whether the ball overlaps a paddle.
  for (const paddle of [player, computer]) {
    const overlaps =
      ball.x + ball.radius >= paddle.x &&
      ball.x - ball.radius <= paddle.x + paddle.width &&
      ball.y + ball.radius >= paddle.y &&
      ball.y - ball.radius <= paddle.y + paddle.height;

    if (overlaps) {
      // Reverse horizontal direction and angle the ball based on where it hit.
      ball.vx *= -1.05;
      const hitPosition =
        (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
      ball.vy = hitPosition * 5;
    }
  }

  // Score when the ball gets past a paddle, then wait for the next serve.
  if (ball.x + ball.radius < 0) {
    computerScoreText.textContent = ++computerScore;
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    waitingToServe = true;
  } else if (ball.x - ball.radius > canvas.width) {
    playerScoreText.textContent = ++playerScore;
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    waitingToServe = true;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dashed line down the middle.
  ctx.fillStyle = "#52616a";
  for (let y = 0; y < canvas.height; y += 24) {
    ctx.fillRect(canvas.width / 2 - 1, y, 2, 12);
  }

  // Draw paddles and ball.
  ctx.fillStyle = "#f2f5f7";
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillRect(computer.x, computer.y, computer.width, computer.height);

  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  if (waitingToServe) {
    ctx.fillStyle = "#bdc8ce";
    ctx.font = "16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Click or press Space to serve", canvas.width / 2, canvas.height - 24);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();