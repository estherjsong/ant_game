const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const messageElement = document.getElementById('message');

let gameRunning = false;
let score = 0;

// ===== Wave 설정 =====
const worldSpeed = 4;
const slope = 1;
let direction = 1; // 1 = 우상향, -1 = 우하향

// ===== 캐릭터 =====
const ball = {
    x: 120, // 화면 고정
    y: canvas.height / 2,
    radius: 15,
    trail: []
};

const MAX_TRAIL_COUNT = 60;

// ===== 장애물 =====
let pipes = [];
const pipeWidth = 60;
const pipeGap = 160;
const pipeInterval = 220;

// 클릭 → 방향 전환
window.addEventListener('mousedown', () => {
    if (!gameRunning) {
        startGame();
        return;
    }
    direction *= -1;
});

function startGame() {
    gameRunning = true;
    score = 0;
    direction = 1;
    ball.y = canvas.height / 2;
    ball.trail = [];
    pipes = [];
    messageElement.style.display = 'none';
    scoreElement.innerText = `Score: 0`;
    requestAnimationFrame(update);
}

function createPipe() {
    const minHeight = 50;
    const maxHeight = canvas.height - pipeGap - minHeight;
    const topHeight =
        Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;

    pipes.push({
        x: canvas.width,
        topHeight,
        passed: false
    });
}

function update() {
    if (!gameRunning) return;

    // ===== 공 이동 =====
    ball.y += worldSpeed * slope * direction;

    // ===== 궤적 =====
    ball.trail.unshift({ x: ball.x, y: ball.y });
    ball.trail.forEach(p => (p.x -= worldSpeed));
    if (ball.trail.length > MAX_TRAIL_COUNT) {
        ball.trail.pop();
    }

    // ===== 장애물 생성 =====
    if (
        pipes.length === 0 ||
        pipes[pipes.length - 1].x < canvas.width - pipeInterval
    ) {
        createPipe();
    }

    // ===== 장애물 이동 & 충돌 =====
    pipes.forEach((pipe, index) => {
        pipe.x -= worldSpeed;

        // 충돌 판정
        if (
            ball.x + ball.radius > pipe.x &&
            ball.x - ball.radius < pipe.x + pipeWidth
        ) {
            if (
                ball.y - ball.radius < pipe.topHeight ||
                ball.y + ball.radius >
                    pipe.topHeight + pipeGap
            ) {
                gameOver();
            }
        }

        // 점수
        if (!pipe.passed && pipe.x + pipeWidth < ball.x) {
            pipe.passed = true;
            score++;
            scoreElement.innerText = `Score: ${score}`;
        }

        // 화면 밖 제거
        if (pipe.x + pipeWidth < 0) {
            pipes.splice(index, 1);
        }
    });

    // ===== 상하 충돌 =====
    if (
        ball.y - ball.radius <= 0 ||
        ball.y + ball.radius >= canvas.height
    ) {
        gameOver();
    }

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ===== 궤적 =====
    ctx.beginPath();
    ctx.strokeStyle = "#A0522D";
    ctx.lineWidth = 30;
    ctx.lineJoin = "round";

    if (ball.trail.length > 1) {
        ctx.moveTo(ball.trail[0].x, ball.trail[0].y);
        for (let i = 1; i < ball.trail.length; i++) {
            ctx.lineTo(ball.trail[i].x, ball.trail[i].y);
        }
    }
    ctx.stroke();

    // ===== 공 =====
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "black";
    ctx.fill();

    // ===== 장애물 =====
    pipes.forEach(pipe => {
        // 위 (파랑)
        ctx.fillStyle = "blue";
        ctx.fillRect(
            pipe.x,
            0,
            pipeWidth,
            pipe.topHeight
        );

        // 아래 (빨강)
        ctx.fillStyle = "red";
        ctx.fillRect(
            pipe.x,
            pipe.topHeight + pipeGap,
            pipeWidth,
            canvas.height - (pipe.topHeight + pipeGap)
        );
    });
}

function gameOver() {
    gameRunning = false;
    messageElement.innerText =
        "Game Over! 다시 하려면 클릭하세요.";
    messageElement.style.display = 'block';
}
