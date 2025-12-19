const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const messageElement = document.getElementById('message');

let gameRunning = false;
let score = 0;
let gravity = 0.25;
let velocity = 0;
let jump = -4.5;

// 캐릭터 설정 (trail 배열 추가)
const bird = {
    x: 50,
    y: 300,
    radius: 15,
    trail: [] // 궤적 좌표를 저장할 배열
};

const MAX_TRAIL_COUNT = 50; // 궤적의 길이 (숫자가 클수록 길어짐)

window.addEventListener('mousedown', () => {
    if (!gameRunning) startGame();
    velocity = jump;
});

function startGame() {
    gameRunning = true;
    score = 0;
    velocity = 0;
    bird.y = 300;
    bird.trail = []; // 게임 시작 시 궤적 초기화
    pipes = [];
    messageElement.style.display = 'none';
    scoreElement.innerText = `Score: 0`;
    requestAnimationFrame(update);
}

// ... (createPipe 함수는 이전과 동일) ...
function createPipe() {
    const minPipeHeight = 50;
    const maxPipeHeight = canvas.height - pipeGap - minPipeHeight;
    const topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1)) + minPipeHeight;
    pipes.push({ x: canvas.width, topHeight: topHeight, passed: false });
}

let pipes = [];
const pipeWidth = 50;
const pipeGap = 150;
const pipeSpeed = 2;

function update() {
    if (!gameRunning) return;

    velocity += gravity;
    bird.y += velocity;

    // --- 궤적 로직 추가 ---
    // 현재 위치를 궤적 배열 맨 앞에 추가
    bird.trail.unshift({ x: bird.x, y: bird.y });
    
    // 궤적의 모든 점들을 왼쪽으로 이동 (배경이 움직이는 효과)
    bird.trail.forEach(p => p.x -= pipeSpeed);

    // 설정한 길이를 넘어가면 오래된 좌표 삭제
    if (bird.trail.length > MAX_TRAIL_COUNT) {
        bird.trail.pop();
    }
    // -----------------------

    if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) gameOver();

    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 200) createPipe();

    pipes.forEach((pipe, index) => {
        pipe.x -= pipeSpeed;
        if (bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + pipeWidth) {
            if (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.topHeight + pipeGap) {
                gameOver();
            }
        }
        if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
            score++;
            pipe.passed = true;
            scoreElement.innerText = `Score: ${score}`;
        }
        if (pipe.x + pipeWidth < 0) pipes.splice(index, 1);
    });

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- 궤적 그리기 (공보다 먼저 그려서 뒤에 깔리게 함) ---
    ctx.beginPath();
    ctx.strokeStyle = "#A0522D"; // 진한 흙색 (Sienna)
    ctx.lineWidth = 30;           // 궤적 두께
    ctx.lineJoin = "round";
    
    if (bird.trail.length > 1) {
        ctx.moveTo(bird.trail[0].x, bird.trail[0].y);
        for (let i = 1; i < bird.trail.length; i++) {
            ctx.lineTo(bird.trail[i].x, bird.trail[i].y);
        }
    }
    ctx.stroke();
    // --------------------------------------------------

    // 캐릭터 그리기
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
    ctx.fillStyle = "black";
    ctx.fill();
    ctx.closePath();

    // 장애물 그리기
    pipes.forEach(pipe => {
        ctx.fillStyle = "blue";
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        ctx.fillStyle = "red";
        ctx.fillRect(pipe.x, pipe.topHeight + pipeGap, pipeWidth, canvas.height - (pipe.topHeight + pipeGap));
    });
}

function gameOver() {
    gameRunning = false;
    messageElement.innerText = "Game Over! 다시 하려면 클릭하세요.";
    messageElement.style.display = 'block';
}