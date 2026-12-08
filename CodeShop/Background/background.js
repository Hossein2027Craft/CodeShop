// دریافت بوم و ابزار رسم
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// متغیرهای انیمیشن
let width, height;
let particles = [];
let hue = 0;
let time = 0;

// موقعیت موس
const mouse = {
    x: -1000,
    y: -1000,
    radius: 170
};

// تنظیم اندازه بوم
function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
}

// ساخت ذرات رنگی
function createParticles() {
    particles = [];

    const count = Math.min(
        260,
        Math.max(70, Math.floor(width * height / 5500))
    );

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            size: Math.random() * 2 + 0.5,
            hue: Math.random() * 360,
            phase: Math.random() * 6.28
        });
    }
}

// دریافت حرکت موس
canvas.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();

    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
});

// غیرفعال کردن اثر موس هنگام خروج
canvas.addEventListener("pointerleave", () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

// انفجار ذرات هنگام کلیک
canvas.addEventListener("pointerdown", event => {
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    for (const p of particles) {
        const dx = p.x - clickX;
        const dy = p.y - clickY;
        const distance = Math.hypot(dx, dy);

        if (distance < 230 && distance > 0) {
            const force = (230 - distance) / 230;

            p.vx += (dx / distance) * force * 5;
            p.vy += (dy / distance) * force * 5;
        }
    }
});

// رسم یک ذره نورانی
function drawParticle(p) {
    const color = (p.hue + hue) % 360;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle = `hsla(${color}, 100%, 65%, 0.95)`;
    ctx.shadowBlur = 12;
    ctx.shadowColor = `hsl(${color}, 100%, 60%)`;

    ctx.fill();
    ctx.shadowBlur = 0;
}

// اتصال ذرات نزدیک
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];

            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const distance = Math.hypot(dx, dy);

            if (distance < 110) {
                const opacity = (1 - distance / 110) * 0.4;
                const color = (a.hue + hue) % 360;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);

                ctx.strokeStyle =
                    `hsla(${color}, 100%, 65%, ${opacity})`;

                ctx.lineWidth = 0.7;
                ctx.stroke();
            }
        }
    }
}

// رسم موج‌های رنگی متحرک
function drawWaves() {
    const colors = [190, 260, 320, 45];

    colors.forEach((color, index) => {
        ctx.beginPath();

        // حرکت موج
        for (let x = 0; x <= width; x += 8) {
            const wave =
                height * (0.25 + index * 0.16) +
                Math.sin(x * 0.006 + time + index) * 45 +
                Math.sin(x * 0.012 - time * 0.7) * 22;

            if (x === 0) {
                ctx.moveTo(x, wave);
            } else {
                ctx.lineTo(x, wave);
            }
        }

        // نور روی موج
        ctx.strokeStyle =
            `hsla(${(color + hue) % 360}, 100%, 60%, 0.16)`;

        ctx.lineWidth = 1.2;
        ctx.shadowBlur = 14;
        ctx.shadowColor =
            `hsl(${(color + hue) % 360}, 100%, 60%)`;

        ctx.stroke();
        ctx.shadowBlur = 0;
    });
}

// نور اطراف موس
function drawMouseGlow() {
    if (mouse.x < 0 || mouse.y < 0) return;

    const gradient = ctx.createRadialGradient(
        mouse.x, mouse.y, 0,
        mouse.x, mouse.y, mouse.radius
    );

    gradient.addColorStop(
        0,
        `hsla(${hue}, 100%, 65%, 0.15)`
    );

    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.fillRect(
        mouse.x - mouse.radius,
        mouse.y - mouse.radius,
        mouse.radius * 2,
        mouse.radius * 2
    );
}

// اجرای انیمیشن
function animate() {
    requestAnimationFrame(animate);

    // پاک کردن فریم قبلی
    ctx.clearRect(0, 0, width, height);

    // تغییر رنگ و زمان
    hue = (hue + 0.25) % 360;
    time += 0.012;

    // حرکت و رسم ذرات
    for (const p of particles) {
        p.phase += 0.02;

        p.x += p.vx + Math.sin(p.phase) * 0.18;
        p.y += p.vy + Math.cos(p.phase) * 0.18;

        // بازگشت ذرات از لبه‌ها
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // دور شدن ذرات از موس
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distance = Math.hypot(dx, dy);

        if (distance < mouse.radius && distance > 0) {
            const force = (mouse.radius - distance) / mouse.radius;

            p.x += (dx / distance) * force * 2;
            p.y += (dy / distance) * force * 2;
        }

        // محدود کردن سرعت
        p.vx *= 0.999;
        p.vy *= 0.999;

        drawParticle(p);
    }

    // رسم موج‌ها، اتصالات و نور موس
    drawWaves();
    drawConnections();
    drawMouseGlow();
}

// راه‌اندازی انیمیشن
window.addEventListener("resize", resize);

resize();
animate();
