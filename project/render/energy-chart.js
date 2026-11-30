export class EnergyChart {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.history = [];
        this.maxPoints = 600;

        this.series = [
            {
                key: 'total',
                label: 'Total',
                color: '#ff8200',
                dash: [],
                visible: true
            },
            {
                key: 'translation',
                label: 'Translational KE',
                color: '#60a5fa',
                dash: [8, 4],
                visible: true
            },
            {
                key: 'rotation',
                label: 'Rotational KE',
                color: '#c084fc',
                dash: [3, 4],
                visible: true
            },
            {
                key: 'potential',
                label: 'Potential',
                color: '#4ade80',
                dash: [12, 4, 3, 4],
                visible: true
            }
        ];

        this.createLegend();
    }

    createLegend() {
        const legend = document.createElement('div');
        legend.className = 'energy-legend';

        for (const series of this.series) {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');

            checkbox.type = 'checkbox';
            checkbox.checked = series.visible;
            checkbox.style.accentColor = series.color;

            checkbox.addEventListener('change', () => {
                series.visible = checkbox.checked;
                this.draw();
            });

            const name = document.createElement('span');
            name.textContent = series.label;
            name.style.color = series.color;

            label.append(checkbox, name);
            legend.appendChild(label);
        }

        this.canvas.before(legend);
    }

    reset() {
        this.history = [];
    }

    record(world) {
        const data = world.diagnostics();

        const point = {
            t: world.time,
            total: data.energy,
            translation: data.translationalEnergy,
            rotation: data.rotationalEnergy,
            potential: data.potentialEnergy
        };

        if (!Object.values(point).every(Number.isFinite)) {
            return;
        }

        this.history.push(point);

        if (this.history.length > this.maxPoints) {
            this.history.shift();
        }
    }

    draw() {
        if (!this.canvas.clientWidth ||
            !this.canvas.clientHeight) return;

        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;

        if (W < 100 || H < 80) return;

        ctx.fillStyle = '#18181a';
        ctx.fillRect(0, 0, W, H);

        const active = this.series.filter(s => s.visible);

        if (this.history.length < 2 || !active.length) {
            ctx.fillStyle = '#b8b8bc';
            ctx.font = '13px monospace';
            ctx.textAlign = 'center';

            ctx.fillText(
                !active.length
                    ? 'Select an energy series'
                    : 'Awaiting simulation data',
                W / 2,
                H / 2
            );

            return;
        }

        const values = this.history.flatMap(
            point => active.map(s => point[s.key])
        );

        let minE = Math.min(0, ...values);
        let maxE = Math.max(0, ...values);

        const padding = Math.max(
            (maxE - minE) * 0.05, 0.01
        );

        minE -= padding;
        maxE += padding;

        const minT = this.history[0].t;
        const maxT = this.history.at(-1).t;
        const spanT = Math.max(maxT - minT, 1e-9);

        const left = 65;
        const right = 20;
        const top = 25;
        const bottom = 42;

        const width = W - left - right;
        const height = H - top - bottom;

        const sx = t =>
            left + (t - minT) / spanT * width;

        const sy = energy =>
            top + (maxE - energy) /
            (maxE - minE) * height;

        ctx.font = '11px monospace';

        // Horizontal grid

        for (let i = 0; i <= 4; i++) {
            const y = top + i * height / 4;
            const value = maxE - i * (maxE - minE) / 4;

            ctx.strokeStyle = '#363639';
            ctx.lineWidth = 1;

            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(W - right, y);
            ctx.stroke();

            ctx.fillStyle = '#b8b8bc';
            ctx.textAlign = 'right';
            ctx.fillText(value.toFixed(1), left - 8, y + 4);
        }

        // Vertical grid

        for (let i = 0; i <= 5; i++) {
            const x = left + i * width / 5;
            const time = minT + i * spanT / 5;

            ctx.strokeStyle = '#303033';

            ctx.beginPath();
            ctx.moveTo(x, top);
            ctx.lineTo(x, H - bottom);
            ctx.stroke();

            ctx.fillStyle = '#b8b8bc';
            ctx.textAlign = 'center';

            ctx.fillText(
                time.toFixed(1),
                x,
                H - bottom + 15
            );
        }

        // Energy curves

        for (const series of active) {
            ctx.strokeStyle = series.color;
            ctx.lineWidth = series.key === 'total' ? 2.5 : 1.8;
            ctx.setLineDash(series.dash);

            ctx.beginPath();

            this.history.forEach((point, index) => {
                const x = sx(point.t);
                const y = sy(point[series.key]);

                if (index === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });

            ctx.stroke();
        }

        ctx.setLineDash([]);

        // Axis labels

        ctx.fillStyle = '#e5e5e5';
        ctx.textAlign = 'center';

        ctx.fillText(
            'Simulation Time (s)',
            left + width / 2,
            H - 6
        );

        ctx.save();
        ctx.translate(14, top + height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Energy (J)', 0, 0);
        ctx.restore();

        ctx.textAlign = 'left';
        ctx.fillText('MECHANICAL ENERGY ANALYSIS', left, 14);
    }
}