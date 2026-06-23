const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");

const tileSize = 20;
let score = 0;

// 1 = Pared, 0 = Punto/Camino, 2 = Vacío (Donde inicia Pac-Man)
const map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,2,1,2,1,1,1,0,1,1,1,1],
    [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
    [1,1,1,1,0,1,2,1,1,2,1,1,2,1,0,1,1,1,1],
    [2,2,2,2,0,2,2,1,2,2,2,1,2,2,0,2,2,2,2],
    [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
    [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
    [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,1,0,0,0,0,0,2,0,0,0,0,0,1,0,0,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Personajes
let pacman = {
    x: 9 * tileSize,
    y: 16 * tileSize,
    dirX: 0,
    dirY: 0,
    nextDirX: 0,
    nextDirY: 0,
    speed: 2,
    angle: 0.2 // Para simular la boca abriéndose
};

let ghost = {
    x: 9 * tileSize,
    y: 8 * tileSize,
    dirX: 1,
    dirY: 0,
    speed: 2,
    color: "#ff0000"
};

// Captura de Teclado
window.addEventListener("keydown", (e) => {
    switch (e.key) {
        case "ArrowUp":    pacman.nextDirX = 0;  pacman.nextDirY = -1; break;
        case "ArrowDown":  pacman.nextDirX = 0;  pacman.nextDirY = 1;  break;
        case "ArrowLeft":  pacman.nextDirX = -1; pacman.nextDirY = 0;  break;
        case "ArrowRight": pacman.nextDirX = 1;  pacman.nextDirY = 0;  break;
    }
});

// Detectar colisiones con el mapa (Paredes)
function isColliding(x, y) {
    let topMapX = Math.floor(x / tileSize);
    let topMapY = Math.floor(y / tileSize);
    let bottomMapX = Math.ceil(x / tileSize) - 1;
    let bottomMapY = Math.ceil(y / tileSize) - 1;

    // Asegurar que las esquinas toquen paredes
    let points = [
        { x: Math.floor(x / tileSize), y: Math.floor(y / tileSize) },
        { x: Math.floor((x + tileSize - 1) / tileSize), y: Math.floor(y / tileSize) },
        { x: Math.floor(x / tileSize), y: Math.floor((y + tileSize - 1) / tileSize) },
        { x: Math.floor((x + tileSize - 1) / tileSize), y: Math.floor((y + tileSize - 1) / tileSize) }
    ];

    return points.some(p => {
        if (p.y >= 0 && p.y < map.length && p.x >= 0 && p.x < map[0].length) {
            return map[p.y][p.x] === 1;
        }
        return false;
    });
}

// Movimiento de Pac-Man
function movePacman() {
    // Intentar cambiar de dirección sólo si estamos alineados a la cuadrícula para evitar atascos
    if (pacman.x % tileSize === 0 && pacman.y % tileSize === 0) {
        if (!isColliding(pacman.x + pacman.nextDirX * tileSize, pacman.y + pacman.nextDirY * tileSize)) {
            pacman.dirX = pacman.nextDirX;
            pacman.dirY = pacman.nextDirY;
        }
    }

    let nextX = pacman.x + pacman.dirX * pacman.speed;
    let nextY = pacman.y + pacman.dirY * pacman.speed;

    if (!isColliding(nextX, nextY)) {
        pacman.x = nextX;
        pacman.y = nextY;
    }
}

// Inteligencia Artificial básica para el Fantasma
function moveGhost() {
    if (ghost.x % tileSize === 0 && ghost.y % tileSize === 0) {
        let directions = [
            {x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1}
        ];
        
        // Filtrar caminos válidos sin dar giros de 180º inmediatos a menos que sea necesario
        let validMoves = directions.filter(d => {
            if (d.x === -ghost.dirX && d.y === -ghost.dirY) return false;
            return !isColliding(ghost.x + d.x * tileSize, ghost.y + d.y * tileSize);
        });

        if (validMoves.length === 0) {
            validMoves = directions.filter(d => !isColliding(ghost.x + d.x * tileSize, ghost.y + d.y * tileSize));
        }

        // Elegir la dirección que lo acerque más a Pacman
        let bestMove = validMoves[0];
        let minDist = Infinity;

        validMoves.forEach(d => {
            let nextGX = ghost.x + d.x * tileSize;
            let nextGY = ghost.y + d.y * tileSize;
            let dist = Math.hypot(pacman.x - nextGX, pacman.y - nextGY);
            if (dist < minDist) {
                minDist = dist;
                bestMove = d;
            }
        });

        if (bestMove) {
            ghost.dirX = bestMove.x;
            ghost.dirY = bestMove.y;
        }
    }

    ghost.x += ghost.dirX * ghost.speed;
    ghost.y += ghost.dirY * ghost.speed;
}

// Comer puntos
function checkEat() {
    let mapX = Math.floor((pacman.x + tileSize / 2) / tileSize);
    let mapY = Math.floor((pacman.y + tileSize / 2) / tileSize);

    if (map[mapY] && map[mapY][mapX] === 0) {
        map[mapY][mapX] = 2; // Vaciar celda
        score += 10;
        scoreEl.innerText = score;
    }
}

// Dibujar Escenario y Personajes
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar Mapa
    for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
            if (map[r][c] === 1) {
                ctx.fillStyle = "#0000ff";
                ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
            } else if (map[r][c] === 0) {
                ctx.fillStyle = "#ffb8ae";
                ctx.beginPath();
                ctx.arc(c * tileSize + tileSize / 2, r * tileSize + tileSize / 2, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // Dibujar Pac-Man animado
    ctx.fillStyle = "#ffff00";
    ctx.beginPath();
    let centerX = pacman.x + tileSize / 2;
    let centerY = pacman.y + tileSize / 2;
    
    // Alternar apertura de boca basado en los fotogramas
    pacman.angle = pacman.angle === 0.2 ? 0.05 : 0.2;
    
    let rotateAngle = 0;
    if (pacman.dirX === 1) rotateAngle = 0;
    if (pacman.dirX === -1) rotateAngle = Math.PI;
    if (pacman.dirY === 1) rotateAngle = Math.PI / 2;
    if (pacman.dirY === -1) rotateAngle = Math.PI * 1.5;

    ctx.arc(centerX, centerY, tileSize / 2, rotateAngle + pacman.angle, rotateAngle + Math.PI * 2 - pacman.angle);
    ctx.lineTo(centerX, centerY);
    ctx.fill();

    // Dibujar Fantasma
    ctx.fillStyle = ghost.color;
    ctx.beginPath();
    ctx.arc(ghost.x + tileSize / 2, ghost.y + tileSize / 2 - 2, tileSize / 2, Math.PI, 0, false);
    ctx.lineTo(ghost.x + tileSize, ghost.y + tileSize);
    ctx.lineTo(ghost.x, ghost.y + tileSize);
    ctx.closePath();
    ctx.fill();
}

// Verificar Game Over
function checkGameOver() {
    let dist = Math.hypot(pacman.x - ghost.x, pacman.y - ghost.y);
    if (dist < tileSize - 4) {
        alert("¡GAME OVER! Tu puntuación final fue: " + score);
        document.location.reload();
    }
}

// Bucle principal del juego (60 FPS fluidos)
function gameLoop() {
    movePacman();
    moveGhost();
    checkEat();
    draw();
    checkGameOver();
    requestAnimationFrame(gameLoop);
}

// Iniciar Juego
gameLoop();