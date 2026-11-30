// ==========================================
// PHYS 311 | SLINGSHOT DESTRUCTION
// ==========================================

const THEME = Object.freeze({

    orange: '#ff8200',
    orangeLight: '#ffb466',

    smokey: '#58595b',

    white: '#ffffff',

    background: '#202023',

    ground: '#171719',

    muted: '#b8b8bc',

    success: '#81d69b'

});

export class Renderer {

    constructor(canvas) {

        this.canvas = canvas;

        this.ctx = canvas.getContext('2d');

        this.showTrails = true;

        this.showVelocity = false;

        this.showGrid = true;

        this.showMass = true;

        this.showCOM = false;

        this.showAngularVelocity = false;

        this.buildMode = false;

        this.selectedObjectId = null;

    }

    // ======================================
    // MAIN RENDERING PIPELINE
    // ======================================

    draw(world) {

        const ctx = this.ctx;

        const W = this.canvas.width;
        const H = this.canvas.height;

        const bounds =
            world.viewBounds ??
            world.bounds ??
            {
                xMin: -12,
                xMax: 12,
                yMin: -8,
                yMax: 8
            };

        const spanX =
            bounds.xMax - bounds.xMin;

        const spanY =
            bounds.yMax - bounds.yMin;

        const scale = Math.min(

            (W - 40) / spanX,

            (H - 40) / spanY

        );

        const offsetX =
            (W - scale * spanX) / 2;

        const offsetY =
            (H - scale * spanY) / 2;

        const sx = x =>
            offsetX +
            (x - bounds.xMin) * scale;

        const sy = y =>
            H - offsetY -
            (y - bounds.yMin) * scale;

        this.camera = {

            scale,

            toScreenX: sx,

            toScreenY: sy,

            toScreenLen: length =>
                length * scale,

            toWorldX: px =>
                bounds.xMin +
                (px - offsetX) / scale,

            toWorldY: py =>
                bounds.yMin +
                (H - offsetY - py) / scale

        };

        ctx.save();

        this.drawBackground(W, H);

        if (world.launcher) {

            this.drawStadium(W, H);

        }

        if (this.showGrid || this.buildMode) {

            this.drawGrid(

                bounds,
                sx,
                sy,
                W,
                H

            );

        }

        this.drawBoundaries(

            world,
            sx,
            sy,
            scale

        );

        this.drawGround(

            world,
            sy,
            scale,
            W,
            H

        );

        this.drawSprings(world, sx, sy);

        if (this.showTrails && !this.buildMode) {

            for (const body of world.bodies) {

                this.drawTrail(body, sx, sy);

            }

        }

        for (const body of world.bodies) {

            if (body.isTarget) {

                this.drawTarget(

                    body, sx, sy, scale

                );

            } else if (
                body.shape === 'rectangle'
            ) {

                this.drawBlock(

                    body, sx, sy, scale

                );

            } else {

                this.drawCircle(

                    body, sx, sy, scale

                );

            }

            if (

                this.showCOM &&

                !body.isTarget

            ) {

                this.drawCOM(body, sx, sy);

            }

            if (

                this.showVelocity &&

                !body.isStatic

            ) {

                this.drawVelocity(body, sx, sy);

            }

            if (

                this.showAngularVelocity &&

                !body.isStatic

            ) {

                this.drawAngularVelocity(

                    body, sx, sy, scale

                );

            }

            if (

                this.buildMode &&

                this.selectedObjectId !== null &&

                body.structureId ===
                    this.selectedObjectId

            ) {

                this.drawSelection(

                    body, sx, sy, scale

                );

            }

        }

        this.drawScaleBar(scale, W);

        this.drawArenaLabel(world);

        ctx.restore();

    }

    // ======================================
    // BACKGROUND
    // ======================================

    drawBackground(W, H) {

        const ctx = this.ctx;

        const gradient =
            ctx.createLinearGradient(

                0, 0, 0, H

            );

        gradient.addColorStop(0, '#19191c');

        gradient.addColorStop(0.55, '#303034');

        gradient.addColorStop(1, '#444448');

        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, W, H);

    }

    // ======================================
    // SUBTLE STADIUM ENVIRONMENT
    // ======================================

    drawStadium(W, H) {

        const ctx = this.ctx;

        ctx.save();

        // Distant stadium seating tiers.

        for (let i = 0; i < 7; i++) {

            const y = H * 0.18 + i * 35;

            ctx.strokeStyle =
                'rgba(180,180,185,0.045)';

            ctx.lineWidth = 16;

            ctx.beginPath();

            ctx.moveTo(-20, y);

            ctx.quadraticCurveTo(

                W / 2,
                y + 75,

                W + 20,
                y

            );

            ctx.stroke();

        }

        // Structural divisions between sections.

        ctx.strokeStyle =
            'rgba(190,190,195,0.035)';

        ctx.lineWidth = 2;

        for (let i = 0; i <= 12; i++) {

            const x = W * i / 12;

            ctx.beginPath();

            ctx.moveTo(x, H * 0.13);

            ctx.lineTo(

                W / 2 + (x - W / 2) * 1.3,

                H * 0.65

            );

            ctx.stroke();

        }

        // Diffuse stadium lighting.

        for (const x of [W * 0.12, W * 0.88]) {

            const glow =
                ctx.createRadialGradient(

                    x, 0, 5,

                    x, 0, H * 0.55

                );

            glow.addColorStop(

                0,
                'rgba(255,255,255,0.15)'

            );

            glow.addColorStop(

                1,
                'rgba(255,255,255,0)'

            );

            ctx.fillStyle = glow;

            ctx.fillRect(0, 0, W, H);

        }

        ctx.restore();

    }

    // ======================================
    // SCIENTIFIC GRID
    // ======================================

    drawGrid(bounds, sx, sy, W, H) {

        const ctx = this.ctx;

        const spacing = 1;

        ctx.save();

        ctx.strokeStyle = this.buildMode

            ? 'rgba(255,255,255,0.14)'

            : 'rgba(255,255,255,0.055)';

        ctx.lineWidth = 1;

        ctx.beginPath();

        for (

            let x =
                Math.ceil(bounds.xMin);

            x <= bounds.xMax;

            x += spacing

        ) {

            ctx.moveTo(sx(x), 0);

            ctx.lineTo(sx(x), H);

        }

        for (

            let y =
                Math.ceil(bounds.yMin);

            y <= bounds.yMax;

            y += spacing

        ) {

            ctx.moveTo(0, sy(y));

            ctx.lineTo(W, sy(y));

        }

        ctx.stroke();

        // Cartesian coordinate axes.

        ctx.strokeStyle =
            'rgba(255,255,255,0.20)';

        ctx.setLineDash([5, 6]);

        ctx.beginPath();

        if (

            bounds.yMin <= 0 &&

            bounds.yMax >= 0

        ) {

            ctx.moveTo(0, sy(0));

            ctx.lineTo(W, sy(0));

        }

        if (

            bounds.xMin <= 0 &&

            bounds.xMax >= 0

        ) {

            ctx.moveTo(sx(0), 0);

            ctx.lineTo(sx(0), H);

        }

        ctx.stroke();

        ctx.restore();

    }

    // ======================================
    // WORLD BOUNDARIES
    // ======================================

    drawBoundaries(world, sx, sy, scale) {

        if (!world.bounds) return;

        const ctx = this.ctx;

        const b = world.bounds;

        ctx.strokeStyle = '#858588';

        ctx.lineWidth = 2;

        ctx.strokeRect(

            sx(b.xMin),

            sy(b.yMax),

            (b.xMax - b.xMin) * scale,

            (b.yMax - b.yMin) * scale

        );

    }

    // ======================================
    // TENNESSEE CHECKERBOARD GROUND
    // ======================================

    drawGround(world, sy, scale, W, H) {

        if (!Number.isFinite(world.groundY)) {
            return;
        }

        const ctx = this.ctx;

        const y = sy(world.groundY);

        const gradient =
            ctx.createLinearGradient(

                0, y, 0, H

            );

        gradient.addColorStop(0, '#29292c');

        gradient.addColorStop(1, '#151517');

        ctx.fillStyle = gradient;

        ctx.fillRect(0, y, W, H - y);

        // Actual physical ground boundary.

        ctx.strokeStyle = '#b8b8bc';

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(0, y);

        ctx.lineTo(W, y);

        ctx.stroke();

        // Decorative checkerboard strip.
        // Does not alter collision geometry.

        const tileSize = 9;

        ctx.save();

        ctx.globalAlpha = 0.85;

        for (let row = 0; row < 2; row++) {

            for (

                let col = 0;

                col * tileSize < W;

                col++

            ) {

                ctx.fillStyle =

                    (row + col) % 2 === 0

                        ? THEME.orange

                        : '#e5e5e5';

                ctx.fillRect(

                    col * tileSize,

                    y + 2 + row * tileSize,

                    tileSize,

                    tileSize

                );

            }

        }

        ctx.restore();

        // Ground information.

        ctx.fillStyle = THEME.muted;

        ctx.font = '12px monospace';

        ctx.textAlign = 'left';

        ctx.fillText(

            'g = 9.81 m/s²',

            22,

            H - 18

        );

        ctx.textAlign = 'right';

        ctx.fillText(

            'DT = 1/240 s',

            W - 22,

            H - 18

        );

        ctx.textAlign = 'left';

    }

    // ======================================
    // SPRING CONNECTIONS
    // ======================================

    drawSprings(world, sx, sy) {

        const ctx = this.ctx;

        ctx.save();

        for (const force of world.forces) {

            if (!force.a || !force.b) continue;

            const x1 = sx(force.a.pos.x);
            const y1 = sy(force.a.pos.y);

            const x2 = sx(force.b.pos.x);
            const y2 = sy(force.b.pos.y);

            const dx = x2 - x1;
            const dy = y2 - y1;

            const length = Math.hypot(dx, dy);

            if (length < 1e-8) continue;

            const nx = -dy / length;
            const ny = dx / length;

            ctx.strokeStyle =
                THEME.orangeLight;

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(x1, y1);

            for (let i = 1; i < 12; i++) {

                const fraction = i / 12;

                const offset =
                    i % 2 === 0 ? -5 : 5;

                ctx.lineTo(

                    x1 + dx * fraction +
                        nx * offset,

                    y1 + dy * fraction +
                        ny * offset

                );

            }

            ctx.lineTo(x2, y2);

            ctx.stroke();

        }

        ctx.restore();

    }

    // ======================================
    // MOTION TRAILS
    // ======================================

    drawTrail(body, sx, sy) {

        if (

            body.isStatic ||

            !body.trail ||

            body.trail.length < 2

        ) return;

        const ctx = this.ctx;

        ctx.save();

        ctx.strokeStyle =

            body.isProjectile

                ? THEME.orange

                : body.color;

        ctx.lineWidth =

            body.isProjectile ? 2 : 1;

        ctx.globalAlpha = 0.45;

        ctx.beginPath();

        body.trail.forEach((point, i) => {

            const x = Array.isArray(point)
                ? point[0]
                : point.x;

            const y = Array.isArray(point)
                ? point[1]
                : point.y;

            if (i === 0) {

                ctx.moveTo(sx(x), sy(y));

            } else {

                ctx.lineTo(sx(x), sy(y));

            }

        });

        ctx.stroke();

        ctx.restore();

    }

    // ======================================
    // ENGINEERED RECTANGULAR TEST OBJECTS
    // ======================================

    drawBlock(body, sx, sy, scale) {

        const ctx = this.ctx;

        const w = body.width * scale;

        const h = body.height * scale;

        ctx.save();

        ctx.translate(

            sx(body.pos.x),

            sy(body.pos.y)

        );

        ctx.rotate(-body.angle);

        // Metallic surface.

        const gradient =
            ctx.createLinearGradient(

                -w / 2,

                -h / 2,

                w / 2,

                h / 2

            );

        gradient.addColorStop(0, '#77787a');

        gradient.addColorStop(0.45, '#58595b');

        gradient.addColorStop(1, '#353638');

        ctx.shadowColor =
            'rgba(0,0,0,0.4)';

        ctx.shadowBlur = 6;

        ctx.shadowOffsetY = 2;

        ctx.fillStyle = gradient;

        ctx.fillRect(

            -w / 2,

            -h / 2,

            w,

            h

        );

        ctx.shadowBlur = 0;

        ctx.shadowOffsetY = 0;

        // Orange identifying strip.

        ctx.fillStyle = THEME.orange;

        ctx.fillRect(

            -w / 2,

            -h / 2,

            w,

            Math.min(6, h * 0.18)

        );

        // Physical outline.

        ctx.strokeStyle = '#b8b8bc';

        ctx.lineWidth = 1.2;

        ctx.strokeRect(

            -w / 2,

            -h / 2,

            w,

            h

        );

        // Recessed front surface.

        if (w > 14 && h > 14) {

            ctx.strokeStyle =
                'rgba(255,255,255,0.16)';

            ctx.lineWidth = 1;

            ctx.strokeRect(

                -w / 2 + 4,

                -h / 2 + 7,

                w - 8,

                h - 11

            );

        }

        // Small structural fasteners.

        if (w > 24 && h > 24) {

            for (const x of [

                -w / 2 + 7,

                w / 2 - 7

            ]) {

                for (const y of [

                    -h / 2 + 10,

                    h / 2 - 7

                ]) {

                    ctx.beginPath();

                    ctx.arc(

                        x,

                        y,

                        1.7,

                        0,

                        Math.PI * 2

                    );

                    ctx.fillStyle = '#b0b0b2';

                    ctx.fill();

                }

            }

        }

        // Actual configured mass.

        if (this.showMass) {

            ctx.save();

            if (h > w * 1.5) {

                ctx.rotate(-Math.PI / 2);

            }

            ctx.font =
                'bold 11px monospace';

            ctx.fillStyle = '#ffffff';

            ctx.textAlign = 'center';

            ctx.textBaseline = 'middle';

            ctx.fillText(

                `${body.m.toFixed(1)} kg`,

                0,

                0,

                Math.max(4, Math.max(w, h) - 8)

            );

            ctx.restore();

        }

        ctx.restore();

    }

    // ======================================
    // CIRCULAR TEST OBJECTS AND PROJECTILES
    // ======================================

    drawCircle(body, sx, sy, scale) {

        const ctx = this.ctx;

        const x = sx(body.pos.x);

        const y = sy(body.pos.y);

        const r = Math.max(

            0.5,

            body.radius * scale

        );

        const color = body.isProjectile

            ? THEME.orange

            : body.color;

        ctx.save();

        const gradient =
            ctx.createRadialGradient(

                x - r * 0.3,

                y - r * 0.3,

                0,

                x,

                y,

                r

            );

        gradient.addColorStop(0, '#ffffff');

        gradient.addColorStop(0.35, color);

        gradient.addColorStop(1, color);

        ctx.beginPath();

        ctx.arc(x, y, r, 0, Math.PI * 2);

        ctx.fillStyle = gradient;

        ctx.fill();

        ctx.strokeStyle = body.isStatic

            ? '#ffffff'

            : 'rgba(255,255,255,0.4)';

        ctx.lineWidth = 1.2;

        ctx.stroke();

        if (

            this.showMass &&

            body.structureId !== undefined &&

            r >= 12

        ) {

            ctx.font = '10px monospace';

            ctx.fillStyle = '#ffffff';

            ctx.textAlign = 'center';

            ctx.textBaseline = 'middle';

            ctx.fillText(

                `${body.m.toFixed(1)}`,

                x,

                y,

                r * 1.6

            );

        }

        ctx.restore();

    }

    // ======================================
    // IMPACT SENSOR TARGETS
    // ======================================

    drawTarget(body, sx, sy, scale) {

        const ctx = this.ctx;

        const x = sx(body.pos.x);

        const y = sy(body.pos.y);

        const r = body.radius * scale;

        const hit = body.isHit === true;

        ctx.save();

        // Outer sensor housing.

        ctx.beginPath();

        ctx.arc(x, y, r, 0, Math.PI * 2);

        ctx.fillStyle = '#353638';

        ctx.fill();

        ctx.strokeStyle = '#e5e5e5';

        ctx.lineWidth = 1.5;

        ctx.stroke();

        // Sensor status ring.

        ctx.beginPath();

        ctx.arc(

            x, y,

            r * 0.72,

            0, Math.PI * 2

        );

        ctx.fillStyle = hit

            ? THEME.success

            : THEME.orange;

        ctx.fill();

        if (hit) {

            // Check mark conveys hit status
            // independently of color.

            ctx.strokeStyle = '#171719';

            ctx.lineWidth = 2.5;

            ctx.lineCap = 'round';

            ctx.beginPath();

            ctx.moveTo(

                x - r * 0.35,

                y

            );

            ctx.lineTo(

                x - r * 0.05,

                y + r * 0.25

            );

            ctx.lineTo(

                x + r * 0.4,

                y - r * 0.3

            );

            ctx.stroke();

        } else {

            ctx.beginPath();

            ctx.arc(

                x, y,

                r * 0.43,

                0, Math.PI * 2

            );

            ctx.fillStyle = '#58595b';

            ctx.fill();

            ctx.strokeStyle = '#ffffff';

            ctx.lineWidth = 1;

            ctx.stroke();

            ctx.beginPath();

            ctx.arc(

                x, y,

                r * 0.18,

                0, Math.PI * 2

            );

            ctx.fillStyle = '#ffffff';

            ctx.fill();

        }

        ctx.restore();

    }

    // ======================================
    // CENTER OF MASS MARKERS
    // ======================================

    drawCOM(body, sx, sy) {

        const ctx = this.ctx;

        const x = sx(body.pos.x);

        const y = sy(body.pos.y);

        ctx.save();

        ctx.beginPath();

        ctx.arc(x, y, 4, 0, Math.PI * 2);

        ctx.fillStyle = '#171719';

        ctx.fill();

        ctx.strokeStyle = '#ffffff';

        ctx.lineWidth = 1;

        ctx.stroke();

        ctx.beginPath();

        ctx.moveTo(x - 6, y);

        ctx.lineTo(x + 6, y);

        ctx.moveTo(x, y - 6);

        ctx.lineTo(x, y + 6);

        ctx.stroke();

        ctx.restore();

    }

    // ======================================
    // VELOCITY VECTORS
    // ======================================

    drawVelocity(body, sx, sy) {

        const speed = Math.hypot(

            body.vel.x,

            body.vel.y

        );

        if (speed < 1e-6) return;

        const ctx = this.ctx;

        const x1 = sx(body.pos.x);

        const y1 = sy(body.pos.y);

        const x2 = sx(

            body.pos.x + 0.25 * body.vel.x

        );

        const y2 = sy(

            body.pos.y + 0.25 * body.vel.y

        );

        const angle = Math.atan2(

            y2 - y1,

            x2 - x1

        );

        const size = 7;

        ctx.save();

        ctx.strokeStyle = '#ffffff';

        ctx.fillStyle = '#ffffff';

        ctx.lineWidth = 1.5;

        ctx.beginPath();

        ctx.moveTo(x1, y1);

        ctx.lineTo(x2, y2);

        ctx.stroke();

        ctx.beginPath();

        ctx.moveTo(x2, y2);

        ctx.lineTo(

            x2 - size *
                Math.cos(angle - Math.PI / 6),

            y2 - size *
                Math.sin(angle - Math.PI / 6)

        );

        ctx.lineTo(

            x2 - size *
                Math.cos(angle + Math.PI / 6),

            y2 - size *
                Math.sin(angle + Math.PI / 6)

        );

        ctx.closePath();

        ctx.fill();

        ctx.restore();

    }

    // ======================================
    // ANGULAR VELOCITY INDICATORS
    // ======================================

    drawAngularVelocity(body, sx, sy, scale) {

        if (Math.abs(body.omega) < 0.01) {
            return;
        }

        const ctx = this.ctx;

        const x = sx(body.pos.x);

        const y = sy(body.pos.y);

        const radius = body.shape === 'rectangle'

            ? Math.hypot(

                body.width,

                body.height

            ) * scale / 2 + 10

            : body.radius * scale + 10;

        const direction =
            body.omega > 0 ? -1 : 1;

        ctx.save();

        ctx.strokeStyle = THEME.orangeLight;

        ctx.fillStyle = THEME.orangeLight;

        ctx.lineWidth = 1.5;

        const start = -Math.PI / 2;

        const end =
            start + direction * Math.PI * 1.25;

        ctx.beginPath();

        ctx.arc(

            x,

            y,

            radius,

            start,

            end,

            direction < 0

        );

        ctx.stroke();

        const ax = x + radius * Math.cos(end);

        const ay = y + radius * Math.sin(end);

        const tangent =
            end + direction * Math.PI / 2;

        ctx.beginPath();

        ctx.moveTo(ax, ay);

        ctx.lineTo(

            ax - 7 * Math.cos(tangent - 0.5),

            ay - 7 * Math.sin(tangent - 0.5)

        );

        ctx.lineTo(

            ax - 7 * Math.cos(tangent + 0.5),

            ay - 7 * Math.sin(tangent + 0.5)

        );

        ctx.closePath();

        ctx.fill();

        ctx.font = '11px monospace';

        ctx.textAlign = 'center';

        ctx.fillText(

            `${body.omega.toFixed(2)} rad/s`,

            x,

            y - radius - 8

        );

        ctx.restore();

    }

    // ======================================
    // BUILD MODE SELECTION
    // ======================================

    drawSelection(body, sx, sy, scale) {

        const ctx = this.ctx;

        ctx.save();

        ctx.translate(

            sx(body.pos.x),

            sy(body.pos.y)

        );

        ctx.rotate(-body.angle);

        ctx.strokeStyle = THEME.orangeLight;

        ctx.lineWidth = 2;

        ctx.setLineDash([5, 4]);

        if (body.shape === 'rectangle') {

            const w = body.width * scale;

            const h = body.height * scale;

            ctx.strokeRect(

                -w / 2 - 5,

                -h / 2 - 5,

                w + 10,

                h + 10

            );

        } else {

            ctx.beginPath();

            ctx.arc(

                0,

                0,

                body.radius * scale + 5,

                0,

                Math.PI * 2

            );

            ctx.stroke();

        }

        ctx.restore();

    }

    // ======================================
    // EXACT ONE-METER SCALE BAR
    // ======================================

    drawScaleBar(scale, W) {

        const ctx = this.ctx;

        const length = scale;

        const x = W - length - 28;

        const y = 42;

        ctx.save();

        ctx.fillStyle =
            'rgba(20,20,22,0.75)';

        ctx.fillRect(

            x - 12,

            y - 28,

            length + 24,

            43

        );

        ctx.strokeStyle = '#ffffff';

        ctx.lineWidth = 1.5;

        ctx.beginPath();

        ctx.moveTo(x, y);

        ctx.lineTo(x + length, y);

        ctx.moveTo(x, y - 5);

        ctx.lineTo(x, y + 5);

        ctx.moveTo(x + length, y - 5);

        ctx.lineTo(x + length, y + 5);

        ctx.stroke();

        ctx.fillStyle = '#ffffff';

        ctx.font = '12px monospace';

        ctx.textAlign = 'center';

        ctx.fillText(

            '1 m',

            x + length / 2,

            y - 10

        );

        ctx.restore();

    }

    // ======================================
    // ACADEMIC ARENA LABEL
    // ======================================

    drawArenaLabel(world) {

        const ctx = this.ctx;

        ctx.save();

        ctx.fillStyle = THEME.orange;

        ctx.fillRect(20, 20, 4, 28);

        ctx.fillStyle = '#ffffff';

        ctx.font = 'bold 13px system-ui';

        ctx.fillText(

            this.buildMode

                ? 'STRUCTURE BUILDER'

                : world.launcher

                    ? 'RIGID-BODY LABORATORY'

                    : 'PHYSICS LABORATORY',

            34,

            30

        );

        ctx.fillStyle = THEME.muted;

        ctx.font = '11px monospace';

        ctx.fillText(

            this.buildMode

                ? 'BUILD MODE / PHYSICS PAUSED'

                : 'PHYS 311 / UTK',

            34,

            46

        );

        ctx.restore();

    }

}