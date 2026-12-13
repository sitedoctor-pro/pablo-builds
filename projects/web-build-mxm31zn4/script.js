const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const ROAD_L = 40, ROAD_R = W - 40;
const LANES = [ROAD_L + 40, W/2, ROAD_R - 40];
const CAR_W = 46, CAR_H = 78;

let player, enemies, lines, score, best, playing, dead, speed, frames, raf, keys = {};

best = parseInt(localStorage.getItem('carBest') || '0');
document.getElementById('best').textContent = best;

function init() {
  player = { x: W/2, y: H - 110, targetX: W/2 };
  enemies = [];
  score = 0;
  frames = 0;
  speed = 4;
  playing = true;
  dead = false;
  document.getElementById('score').textContent = 0;
  lines = [];
  for (let y = -80; y < H; y += 80) lines.push({ y });
  for (let i = 0; i < 2; i++) spawnEnemy(H * 0.3 - i * 260);
}

function spawnEnemy(y) {
  const lane = Math.floor(Math.random() * 3);
  const colors = ['#e63946', '#457b9d', '#f4a261', '#9b5de5', '#2a9d8f'];
  enemies.push({
    x: LANES[lane],
    y: y !== undefined ? y : -CAR_H - 20,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function movePlayer(dir) {
  if (!playing || dead) return;
  player.targetX = Math.max(LANES[0], Math.min(LANES[2], player.targetX + dir * 120));
}

function update() {
  if (!playing || dead) return;
  frames++;

  player.x += (player.targetX - player.x) * 0.18;

  speed = 4 + Math.min(6, score / 400);

  lines.forEach(l => {
    l.y += speed;
    if (l.y > H) l.y -= H;
  });

  enemies.forEach(e => { e.y += speed; });
  enemies = enemies.filter(e => e.y < H + 100);
  const last = enemies.reduce((m, e) => Math.min(m, e.y), H);
  if (last > -60) spawnEnemy();

  score += speed * 0.12;
  document.getElementById('score').textContent = Math.floor(score);

  enemies.forEach(e => {
    const dx = Math.abs(player.x - e.x);
    const dy = Math.abs(player.y - e.y);
    if (dx < CAR_W - 12 && dy < CAR_H - 16) gameOver();
  });
}

function drawCar(x, y, color, isPlayer) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, CAR_H/2 - 4, CAR_W/2, 8, 0, 0, Math.PI*2);
  ctx.fill();

  const grad = ctx.createLinearGradient(-CAR_W/2, 0, CAR_W/2, 0);
  grad.addColorStop(0, color);
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-CAR_W/2, -CAR_H/2, CAR_W, CAR_H, 12);
  ctx.fill();

  ctx.fillStyle = 'rgba(20,30,50,0.85)';
  ctx.beginPath();
  ctx.roundRect(-CAR_W/2 + 7, -CAR_H/2 + 14, CAR_W - 14, 20, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-CAR_W/2 + 7, CAR_H/2 - 30, CAR_W - 14, 16, 6);
  ctx.fill();

  ctx.fillStyle = '#1a1a1a';
  [-1, 1].forEach(s => {
    ctx.fillRect(s * (CAR_W/2 - 4) - (s > 0 ? 4 : 0), -CAR_H/2 + 10, 8, 16);
    ctx.fillRect(s * (CAR_W/2 - 4) - (s > 0 ? 4 : 0), CAR_H/2 - 26, 8, 16);
  });

  if (isPlayer) {
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.arc(-12, -CAR_H/2 + 4, 4, 0, Math.PI*2);
    ctx.arc(12, -CAR_H/2 + 4, 4, 0, Math.PI*2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ff5252';
    ctx.beginPath();
    ctx.arc(-12, CAR_H/2 - 4, 3.5, 0, Math.PI*2);
    ctx.arc(12, CAR_H/2 - 4, 3.5, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

function draw() {
  ctx.fillStyle = '#2d3436';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#636e72';
  ctx.fillRect(0, 0, ROAD_L, H);
  ctx.fillRect(ROAD_R, 0, ROAD_L, H);

  ctx.fillStyle = '#ffd60a';
  for (let i = 0; i < H; i += 40) {
    ctx.fillRect(ROAD_L - 6, i, 6, 22);
    ctx.fillRect(ROAD_R, i, 6, 22);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  lines.forEach(l => {
    ctx.fillRect(W/2 - 3, l.y, 6, 40);
    ctx.fillRect(LANES[0] + (LANES[1]-LANES[0])/2 - 3, l.y, 6, 40);
    ctx.fillRect(LANES[1] + (LANES[2]-LANES[1])/2 - 3, l.y, 6, 40);
  });

  enemies.forEach(e => drawCar(e.x, e.y + CAR_H/2, e.color, false));
  drawCar(player.x, player.y, '#00b4d8', true);
}

function loop() {
  update();
  draw();
  raf = requestAnimationFrame(loop);
}

function gameOver() {
  dead = true;
  playing = false;
  if (score > best) {
    best = Math.floor(score);
    localStorage.setItem('carBest', best);
    document.getElementById('best').textContent = best;
  }
  document.getElementById('ovTitle').textContent = '💥 تحطمات!';
  document.getElementById('ovSub').innerHTML = 'المسافة ديالك: ' + Math.floor(score) + ' 🎯<br>أفضل نتيجة: ' + best;
  document.getElementById('overlay').classList.remove('hidden');
}

function startGame() {
  init();
  document.getElementById('overlay').classList.add('hidden');
  if (!raf) loop();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); movePlayer(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); movePlayer(1); }
});

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  movePlayer(x < W/2 ? -1 : 1);
});

init();
draw();
loop();