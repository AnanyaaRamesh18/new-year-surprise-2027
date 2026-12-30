
const enterButton = document.getElementById("enterButton");
const welcome = document.getElementById("welcome");
const portalScreen = document.getElementById("portalScreen");
const bouquetScreen = document.getElementById("bouquetScreen");
const canvas = document.getElementById("bouquetCanvas");
const ctx = canvas.getContext("2d");

let particles = [];
let animationStarted = false;
let animationFrame = 0;
let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

// ✦ Create the background stars
const stars = document.querySelector(".stars");

if (stars) {
    stars.innerHTML = "";

    for (let i = 0; i < 100; i++) {
        const star = document.createElement("span");
        star.className = "star";
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        star.style.animationDelay = Math.random() * 4 + "s";
        stars.appendChild(star);
    }
}

// ✦ Canvas setup
function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ✦ Add particles to the bouquet
function addParticle(x, y, color, stage, size = 2.5) {
    particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        targetX: width / 2 + x,
        targetY: height / 2 + y,
        color,
        size: size * (0.75 + Math.random() * 0.5),
        delay: stage,
        speed: 0.035 + Math.random() * 0.025
    });
}

// ✦ Fill an ellipse with particles
function ellipseParticles(cx, cy, rx, ry, color, stage, spacing = 5) {
    for (let y = -ry; y <= ry; y += spacing) {
        for (let x = -rx; x <= rx; x += spacing) {
            if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
                addParticle(
                    cx + x + (Math.random() - 0.5) * 2,
                    cy + y + (Math.random() - 0.5) * 2,
                    color,
                    stage
                );
            }
        }
    }
}

// ✦ Draw a line using particles
function particleLine(x1, y1, x2, y2, color, stage, spacing = 4) {
    const distance = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(distance / spacing);

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        addParticle(
            x1 + (x2 - x1) * t,
            y1 + (y2 - y1) * t,
            color,
            stage
        );
    }
}

// ✦ Rose petals
function createRose(cx, cy, radius, stage) {
    const petalColors = [
        "#ff739e",
        "#f84f83",
        "#e83e78",
        "#ff9bb8",
        "#d92e69"
    ];

    // Outer overlapping petals
    for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const px = cx + Math.cos(angle) * radius * 0.48;
        const py = cy + Math.sin(angle) * radius * 0.48;

        ellipseParticles(
            px,
            py,
            radius * 0.42,
            radius * 0.34,
            petalColors[i % petalColors.length],
            stage,
            4
        );
    }

    // Inner petals
    for (let i = 0; i < 7; i++) {
        const angle = (Math.PI * 2 * i) / 7;
        const px = cx + Math.cos(angle) * radius * 0.22;
        const py = cy + Math.sin(angle) * radius * 0.22;

        ellipseParticles(
            px,
            py,
            radius * 0.29,
            radius * 0.27,
            petalColors[(i + 2) % petalColors.length],
            stage + 8,
            4
        );
    }

    // Rose centre
    ellipseParticles(cx, cy, radius * 0.19, radius * 0.19,
        "#ffb1c6", stage + 12, 3.5);
}

// ✦ Build the complete bouquet
function createBouquet() {
    particles = [];

    // Five roses arranged as one overlapping flower bunch
    createRose(-35, -116, 34, 0);
    createRose(0, -132, 36, 5);
    createRose(35, -116, 34, 10);
    createRose(-19, -82, 33, 15);
    createRose(19, -82, 33, 20);

    // Green leaves around and between the roses
    const leaves = [
        [-67, -100, 17, 8, -0.5],
        [67, -100, 17, 8, 0.5],
        [-54, -65, 19, 9, 0.5],
        [54, -65, 19, 9, -0.5],
        [-36, -45, 17, 8, -0.5],
        [36, -45, 17, 8, 0.5],
        [-12, -52, 15, 7, 0.2],
        [12, -52, 15, 7, -0.2]
    ];

    leaves.forEach(([x, y, rx, ry], index) => {
        ellipseParticles(x, y, rx, ry, "#3eaa72", 65 + index * 3, 4);
    });

    // Stems converging towards the bouquet neck
    particleLine(-50, -48, -12, 91, "#39845c", 90);
    particleLine(-15, -45, -5, 96, "#39845c", 90);
    particleLine(15, -45, 5, 96, "#39845c", 90);
    particleLine(50, -48, 12, 91, "#39845c", 90);

    // Wrapping: two folded sides, narrow at the bottom
    const wrapColors = ["#e9c6e9", "#c9a5d8", "#f2d9ed"];

    for (let y = -52; y <= 132; y += 5) {
        const t = (y + 52) / 184;
        const halfWidth = 67 - t * 47;

        for (let x = -halfWidth; x <= halfWidth; x += 5) {
            const color = wrapColors[
                Math.floor(Math.random() * wrapColors.length)
            ];
            addParticle(x, y, color, 125);
        }
    }

    // Folded wrapping edges
    particleLine(-67, -52, -20, 132, "#f5dff0", 135);
    particleLine(67, -52, 20, 132, "#f5dff0", 135);
    particleLine(-20, 132, 20, 132, "#d8b8e5", 135);

    // Ribbon around the neck
    ellipseParticles(0, 88, 20, 9, "#e89ab9", 165, 3.5);

    // Bow loops
    ellipseParticles(-17, 78, 16, 10, "#f4a6c3", 175, 3.5);
    ellipseParticles(17, 78, 16, 10, "#f4a6c3", 175, 3.5);

    // Ribbon tails
    particleLine(-8, 88, -25, 116, "#f5b5cf", 185);
    particleLine(8, 88, 25, 116, "#f5b5cf", 185);

    // Bow centre
    ellipseParticles(0, 84, 6, 7, "#ffe0ed", 190, 3);
}

// ✦ Animate particles into the bouquet
function startBouquet() {
    if (animationStarted) return;

    animationStarted = true;
    createBouquet();
    animationFrame = 0;
    animateBouquet();
}

function animateBouquet() {
    ctx.clearRect(0, 0, width, height);
    animationFrame++;

    particles.forEach(p => {
        if (animationFrame > p.delay) {
            p.x += (p.targetX - p.x) * p.speed;
            p.y += (p.targetY - p.y) * p.speed;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 7;
        ctx.shadowColor = p.color;
        ctx.fill();
    });

    ctx.shadowBlur = 0;
    requestAnimationFrame(animateBouquet);
}

// ✦ Enter the universe
enterButton.addEventListener("click", () => {
    welcome.style.opacity = "0";
    welcome.style.pointerEvents = "none";

    portalScreen.classList.add("active");

    setTimeout(() => {
        portalScreen.classList.remove("active");
        bouquetScreen.classList.add("active");

        setTimeout(() => {
            startBouquet();
        }, 700);
    }, 3000);
});
// Show Continue button after the bouquet assembles
const continueButton = document.getElementById("continueButton");

let bouquetWait = setInterval(() => {
    if (bouquetScreen.classList.contains("active")) {
        clearInterval(bouquetWait);

        setTimeout(() => {
            continueButton.classList.add("show");
        }, 12000);
    }
}, 500);
// ✦ Next magical scene
const messageScreen = document.getElementById("messageScreen");
const messageCanvas = document.getElementById("messageCanvas");
const messageCtx = messageCanvas.getContext("2d");

continueButton.addEventListener("click", () => {
    continueButton.classList.remove("show");
    messageScreen.classList.add("active");
    startMessageParticles();
});

function startMessageParticles() {
    messageCanvas.width = window.innerWidth;
    messageCanvas.height = window.innerHeight;

    const w = messageCanvas.width;
    const h = messageCanvas.height;

    const offscreen = document.createElement("canvas");
    offscreen.width = w;
    offscreen.height = h;

    const offCtx = offscreen.getContext("2d");

    offCtx.fillStyle = "white";
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";
    offCtx.font = `400 ${Math.min(w / 13, 42)}px Georgia`;
    offCtx.fillText("You make ordinary", w / 2, h / 2 - 25);
    offCtx.fillText("moments special.", w / 2, h / 2 + 30);

    const pixels = offCtx.getImageData(0, 0, w, h).data;
    const targets = [];

    for (let y = 0; y < h; y += 5) {
        for (let x = 0; x < w; x += 5) {
            const index = (y * w + x) * 4;

            if (pixels[index + 3] > 128) {
                targets.push({ x, y });
            }
        }
    }

    const messageParticles = targets.map(target => ({
        x: Math.random() * w,
        y: Math.random() * h,
        targetX: target.x,
        targetY: target.y
    }));

    function animateMessage() {
        messageCtx.clearRect(0, 0, w, h);

        messageParticles.forEach(p => {
            p.x += (p.targetX - p.x) * 0.035;
            p.y += (p.targetY - p.y) * 0.035;

            messageCtx.beginPath();
            messageCtx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
            messageCtx.fillStyle = "#f6c9ff";
            messageCtx.shadowBlur = 10;
            messageCtx.shadowColor = "#d98bff";
            messageCtx.fill();
        });

        messageCtx.shadowBlur = 0;
        requestAnimationFrame(animateMessage);
    }

    animateMessage();
}
// ✦ Second message reveal
continueButton.addEventListener("click", () => {
    setTimeout(() => {
        document.getElementById("messageText").classList.add("fade-out");
        messageCanvas.classList.add("fade-out");

        setTimeout(() => {
            document.getElementById("secondMessage").classList.add("show");
        }, 2200);

    }, 7000);
});

// ✦ FINAL NEW YEAR REVEAL
const finalScreen = document.getElementById("finalScreen");
const finalCanvas = document.getElementById("finalCanvas");
const finalCtx = finalCanvas.getContext("2d");

let finalParticles = [];
let finalAnimationRunning = false;

function startFinalShow() {
    if (finalAnimationRunning) return;
    finalAnimationRunning = true;

    finalCanvas.width = window.innerWidth;
    finalCanvas.height = window.innerHeight;

    const fw = finalCanvas.width;
    const fh = finalCanvas.height;

    // Create galaxy sparkles
    for (let i = 0; i < 130; i++) {
        finalParticles.push({
            x: Math.random() * fw,
            y: Math.random() * fh,
            radius: Math.random() * 2 + 0.5,
            alpha: Math.random(),
            speed: Math.random() * 0.02 + 0.005
        });
    }

    const fireworks = [];

    function createFirework() {
        const x = Math.random() * fw;
        const y = Math.random() * fh * 0.55;
        const colors = ["#ff9ecb", "#d9a7ff", "#fff0c9", "#9edcff"];

        for (let i = 0; i < 45; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;

            fireworks.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    let lastFirework = 0;

    function animateFinal(time) {
        finalCtx.clearRect(0, 0, fw, fh);

        // Galaxy sparkles
        finalParticles.forEach(p => {
            p.alpha += p.speed;

            finalCtx.beginPath();
            finalCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            finalCtx.fillStyle =
                `rgba(255, 230, 255, ${0.3 + Math.abs(Math.sin(p.alpha)) * 0.7})`;
            finalCtx.fill();
        });

        // Fireworks
        if (time - lastFirework > 1100) {
            createFirework();
            lastFirework = time;
        }

        fireworks.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.025;
            p.life -= 0.012;

            finalCtx.globalAlpha = Math.max(p.life, 0);

            finalCtx.beginPath();
            finalCtx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            finalCtx.fillStyle = p.color;
            finalCtx.shadowBlur = 12;
            finalCtx.shadowColor = p.color;
            finalCtx.fill();

            if (p.life <= 0) {
                fireworks.splice(index, 1);
            }
        });

        finalCtx.globalAlpha = 1;
        finalCtx.shadowBlur = 0;

        requestAnimationFrame(animateFinal);
    }

    if (Math.random() < 0.035) {
    createFirework();
}
    requestAnimationFrame(animateFinal);
}

// ✦ Move to the final scene after the second message
continueButton.addEventListener("click", () => {
    setTimeout(() => {
        finalScreen.classList.add("active");
        startFinalShow();
    }, 14000);
});

// ✦ Magical background music
let musicStarted = false;
let musicContext;

function startMagicalMusic() {
    if (musicStarted) return;

    musicStarted = true;

    musicContext = new (window.AudioContext || window.webkitAudioContext)();

    const master = musicContext.createGain();
    master.gain.setValueAtTime(0, musicContext.currentTime);
    master.gain.linearRampToValueAtTime(
        0.07,
        musicContext.currentTime + 4
    );
    master.connect(musicContext.destination);

    // Dreamy ambient notes
    const notes = [261.63, 329.63, 392.00, 493.88];

    notes.forEach((frequency, index) => {
        const oscillator = musicContext.createOscillator();
        const volume = musicContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        volume.gain.value = 0.18;

        oscillator.connect(volume);
        volume.connect(master);

        oscillator.start();
    });

    // Gentle repeating melody
    const melody = [523.25, 659.25, 587.33, 493.88,
                    392.00, 440.00, 523.25, 392.00];

    let noteIndex = 0;

    function playNextNote() {
        if (!musicStarted) return;

        const oscillator = musicContext.createOscillator();
        const volume = musicContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = melody[noteIndex];

        volume.gain.setValueAtTime(0.0001, musicContext.currentTime);
        volume.gain.exponentialRampToValueAtTime(
            0.045,
            musicContext.currentTime + 0.15
        );
        volume.gain.exponentialRampToValueAtTime(
            0.0001,
            musicContext.currentTime + 1.8
        );

        oscillator.connect(volume);
        volume.connect(master);

        oscillator.start();
        oscillator.stop(musicContext.currentTime + 2);

        noteIndex = (noteIndex + 1) % melody.length;

        setTimeout(playNextNote, 1800);
    }

    playNextNote();
}

// Start music when entering the universe
enterButton.addEventListener("click", startMagicalMusic);
musicStarted = true;
document.getElementById("enterButton").addEventListener("click", () => {
    const music = document.getElementById("backgroundMusic");
    music.volume = 0.35;
    music.play();
});