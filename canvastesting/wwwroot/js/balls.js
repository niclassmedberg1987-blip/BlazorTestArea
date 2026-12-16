export function drawRedLine(canvasId, points) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !points || points.length === 0) {
        return;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "red";
    for (const p of points) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Per-canvas position history used to render comet tails.
const trails = new Map();
const TRAIL_LENGTH = 15;

export function drawBalls(canvasId, balls, wall) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !balls) {
        return;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (wall) {
        ctx.fillStyle = "#444";
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }

    // Keep a rolling history of each ball's positions (reset if the count changes).
    let history = trails.get(canvasId);
    if (!history || history.length !== balls.length) {
        history = balls.map(() => []);
        trails.set(canvasId, history);
    }

    ctx.lineCap = "round";

    for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const tr = history[i];

        tr.push({ x: b.x, y: b.y });
        if (tr.length > TRAIL_LENGTH) {
            tr.shift();
        }

        // Draw the fading comet tail: older segments are more transparent and thinner.
        ctx.strokeStyle = b.color;
        for (let k = 0; k < tr.length - 1; k++) {
            const p1 = tr[k];
            const p2 = tr[k + 1];

            // Skip long jumps (e.g. a wall bounce) so the tail doesn't streak across.
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            if (dx * dx + dy * dy > 900) {
                continue;
            }

            const factor = (k + 1) / tr.length;
            ctx.globalAlpha = factor * 0.6;
            ctx.lineWidth = 1 + 4 * factor;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

