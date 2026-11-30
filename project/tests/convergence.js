// PHYS 311 | Slingshot Destruction
// Week 13: Numerical Convergence Study
//
// Run: node convergence.js

import { Body } from '../engine/body.js';
import { World } from '../engine/world.js';
import { Spring } from '../engine/forces.js';

import {
  Euler,
  EulerCromer,
  VelocityVerlet
} from '../engine/integrators.js';

// ==========================================
// CONFIGURATION
// ==========================================

const MASS = 1;
const K = 1;
const X0 = 1;
const REST_LENGTH = 2;
const T_END = 2;

const OMEGA = Math.sqrt(K / MASS);

const TIMESTEPS = [
  1 / 60,
  1 / 120,
  1 / 240,
  1 / 480,
  1 / 960,
  1 / 1920
];

const INTEGRATORS = [
  Euler,
  EulerCromer,
  VelocityVerlet
];

// ==========================================
// ANALYTICAL SOLUTION
// ==========================================

function exactPosition(t) {

  return REST_LENGTH +
    X0 * Math.cos(OMEGA * t);

}

function exactVelocity(t) {

  return -X0 * OMEGA *
    Math.sin(OMEGA * t);

}

// ==========================================
// OSCILLATOR EXPERIMENT
// ==========================================

function simulate(Integrator, dt, duration) {

  const world = new World({
    integrator: new Integrator(),
    pairCollisions: false
  });

  world.setConservativeMode(true);

  const anchor = world.add(new Body({
    x: 0,
    y: 0,
    isStatic: true
  }));

  const mass = world.add(new Body({
    x: REST_LENGTH + X0,
    y: 0,
    vx: 0,
    vy: 0,
    m: MASS
  }));

  world.addForce(
    new Spring(
      anchor,
      mass,
      K,
      REST_LENGTH
    )
  );

  const steps = Math.round(duration / dt);

  const E0 = world.totalEnergy();

  let peakEnergyDrift = 0;

  for (let i = 0; i < steps; i++) {

    world.step(dt);

    const drift =
      100 * Math.abs(world.totalEnergy() - E0) /
      Math.abs(E0);

    peakEnergyDrift = Math.max(
      peakEnergyDrift,
      drift
    );

  }

  const E = world.totalEnergy();

  return {
    dt,
    steps,
    x: mass.pos.x,
    vx: mass.vel.x,

    finalEnergyDrift:
      100 * (E - E0) / Math.abs(E0),

    peakEnergyDrift

  };

}

// ==========================================
// LOG-LOG CONVERGENCE SLOPE
// ==========================================

function fitOrder(points) {

  const x = points.map(
    p => Math.log(p.dt)
  );

  const y = points.map(
    p => Math.log(p.error)
  );

  const n = points.length;

  const xMean =
    x.reduce((a, b) => a + b, 0) / n;

  const yMean =
    y.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let denominator = 0;

  for (let i = 0; i < n; i++) {

    numerator +=
      (x[i] - xMean) *
      (y[i] - yMean);

    denominator +=
      (x[i] - xMean) ** 2;

  }

  return numerator / denominator;

}

// ==========================================
// CONVERGENCE EXPERIMENT
// ==========================================

console.log('\nPHYS 311 | CONVERGENCE STUDY');
console.log('================================');

console.log(`Mass: ${MASS} kg`);
console.log(`Spring constant: ${K} N/m`);
console.log(`Initial displacement: ${X0} m`);
console.log(`Final time: ${T_END} s`);

console.log(
  `Exact position: ${exactPosition(T_END).toFixed(10)} m`
);

console.log(
  `Exact velocity: ${exactVelocity(T_END).toFixed(10)} m/s`
);

const summary = [];

for (const Integrator of INTEGRATORS) {

  const results = TIMESTEPS.map(dt =>
    simulate(Integrator, dt, T_END)
  );

  const reference = results.at(-1);

  let previousError = null;

  const fitPoints = [];

  const table = results.map(result => {

    const error = Math.abs(
      result.x - exactPosition(T_END)
    );

    const referenceError = Math.abs(
      result.x - reference.x
    );

    const ratio = previousError === null
      ? null
      : previousError / error;

    const order = ratio === null
      ? null
      : Math.log2(ratio);

    previousError = error;

    if (error > 1e-12) {

      fitPoints.push({
        dt: result.dt,
        error
      });

    }

    return {

      DT: `1/${Math.round(1 / result.dt)}`,

      Steps: result.steps,

      'Position (m)':
        result.x.toFixed(10),

      'Analytic Error (m)':
        error.toExponential(6),

      'Finest DT Error (m)':
        referenceError.toExponential(6),

      Ratio:
        ratio === null ? '-' : ratio.toFixed(4),

      Order:
        order === null ? '-' : order.toFixed(4),

      'Peak Energy Drift (%)':
        result.peakEnergyDrift.toFixed(6)

    };

  });

  const fittedOrder = fitOrder(fitPoints);

  const expectedOrder =
    Integrator === VelocityVerlet ? 2 : 1;

  console.log(`\n${Integrator.name}`);
  console.table(table);

  summary.push({

    Integrator: Integrator.name,

    'Expected Order': expectedOrder,

    'Measured Order': fittedOrder.toFixed(5),

    Pass:
      Math.abs(fittedOrder - expectedOrder) < 0.15

  });

}

console.log('\nCONVERGENCE SUMMARY');
console.table(summary);

// ==========================================
// LONG-DURATION CONSERVATION
// ==========================================

const LONG_DURATION = 60;
const DT = 1 / 240;

console.log('\nLONG-DURATION ENERGY CONSERVATION');
console.log(`Duration: ${LONG_DURATION} s`);
console.log(`DT: 1/240 s`);

const conservationResults = [];

for (const Integrator of INTEGRATORS) {

  const result = simulate(
    Integrator,
    DT,
    LONG_DURATION
  );

  conservationResults.push({

    Integrator: Integrator.name,

    Steps: result.steps,

    'Final Drift (%)':
      result.finalEnergyDrift.toFixed(8),

    'Peak Drift (%)':
      result.peakEnergyDrift.toFixed(8),

    Finite:
      Number.isFinite(result.x) &&
      Number.isFinite(result.vx)

  });

}

console.table(conservationResults);