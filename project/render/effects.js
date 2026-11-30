export class ImpactEffects {
    constructor() {
        this.effects = [];
        this.activatedTargets = new Set();
        this.duration = 0.65;
    }

    reset() {
        this.effects = [];
        this.activatedTargets.clear();
    }

    update(world) {
        for (const body of world.bodies) {
            if (!body.isTarget || !body.isHit) continue;

            if (this.activatedTargets.has(body.id)) continue;

            this.activatedTargets.add(body.id);

            const particles = [];

            for (let i = 0; i < 16; i++) {
                const angle = i * 2 * Math.PI / 16;

                particles.push({
                    angle,
                    speed: 1.5 + (i % 4) * 0.4
                });
            }

            this.effects.push({
                x: body.pos.x,
                y: body.pos.y,
                start: world.time,
                radius: body.radius,
                particles
            });
        }

        this.effects = this.effects.filter(
            effect =>
                world.time - effect.start < this.duration
        );
    }

    draw(ctx, camera, time) {
        if (!camera) return;

        ctx.save();

        for (const effect of this.effects) {
            const age = Math.max(0, time - effect.start);
            const progress = age / this.duration;

            if (progress >= 1) continue;

            const x = camera.toScreenX(effect.x);
            const y = camera.toScreenY(effect.y);

            const radius = camera.toScreenLen(
                effect.radius + progress * 1.2
            );

            // Expanding impact ring

            ctx.globalAlpha = 1 - progress;
            ctx.strokeStyle = '#ffb466';
            ctx.lineWidth = 2.5;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.stroke();

            // Decorative impact particles

            ctx.fillStyle = '#ff8200';

            for (const particle of effect.particles) {
                const distance = particle.speed * age;

                const px = effect.x +
                    Math.cos(particle.angle) * distance;

                const py = effect.y +
                    Math.sin(particle.angle) * distance;

                ctx.beginPath();

                ctx.arc(
                    camera.toScreenX(px),
                    camera.toScreenY(py),
                    Math.max(1, 3 * (1 - progress)),
                    0,
                    2 * Math.PI
                );

                ctx.fill();
            }
        }

        ctx.restore();
    }
}