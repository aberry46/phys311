// PHYS 311 | Slingshot Destruction
// Extended Numerical Validation
//
// Run: node extended-validation.js

import { Body } from '../engine/body.js';
import { World } from '../engine/world.js';

import {
  resolvePair,
  resolveCircleRectangle
} from '../engine/collisions.js';

import {
  Euler,
  EulerCromer,
  VelocityVerlet
} from '../engine/integrators.js';

import { performance } from 'node:perf_hooks';

// ==========================================
// CONFIGURATION
// ==========================================

const DT = 1 / 240;

const TRIALS = 1000;

const TOLERANCE = 1e-10;

const INTEGRATORS = [
  Euler,
  EulerCromer,
  VelocityVerlet
];

// ==========================================
// SEEDED RANDOM NUMBER GENERATOR
// ==========================================

const SEED = 311;

let seed = SEED;

function random() {

  seed = (
    Math.imul(1664525, seed) +
    1013904223
  ) >>> 0;

  return seed / 4294967296;

}

function uniform(min, max) {

  return min + (max - min) * random();

}

// ==========================================
// PHYSICAL QUANTITIES
// ==========================================

function momentum(a, b) {

  return {

    x: a.m * a.vel.x + b.m * b.vel.x,

    y: a.m * a.vel.y + b.m * b.vel.y

  };

}

function kineticEnergy(a, b) {

  return a.kineticEnergy() +
         b.kineticEnergy();

}

function finiteBody(body) {

  return [

    body.pos.x,
    body.pos.y,
    body.vel.x,
    body.vel.y,
    body.angle,
    body.omega

  ].every(Number.isFinite);

}

// ==========================================
// RANDOMIZED COLLISION TESTS
// ==========================================

function randomizedCollisions(shape) {

  let passed = 0;

  let maxMomentumError = 0;

  let maxRelativeMomentumError = 0;

  let maxEnergyIncrease = 0;

  let totalEnergyLost = 0;

  for (let i = 0; i < TRIALS; i++) {

    const restitution = uniform(0, 0.95);

    const massA = uniform(0.5, 5);

    const massB = uniform(0.5, 5);

    const speed = uniform(1, 20);

    const radius = uniform(0.15, 0.5);

    const tangential = uniform(-2, 2);

    let a;
    let b;

    let collide;

    // ======================================
    // CIRCLE-CIRCLE
    // ======================================

    if (shape === 'Circle-Circle') {

      const r2 = uniform(0.15, 0.5);

      a = new Body({

        shape: 'circle',

        x: 0,
        y: 0,

        vx: speed,
        vy: tangential,

        m: massA,

        radius

      });

      b = new Body({

        shape: 'circle',

        x: radius + r2 - 0.001,

        y: 0,

        vx: 0,
        vy: 0,

        m: massB,

        radius: r2

      });

      collide = () =>
        resolvePair(a, b, restitution, true);

    }

    // ======================================
    // CIRCLE-RECTANGLE
    // ======================================

    else {

      const width = uniform(0.5, 2);

      const height = uniform(0.5, 2);

      a = new Body({

        shape: 'circle',

        x: -width / 2 - radius + 0.001,

        y: uniform(
          -0.4 * height,
           0.4 * height
        ),

        vx: speed,
        vy: tangential,

        m: massA,

        radius

      });

      b = new Body({

        shape: 'rectangle',

        x: 0,
        y: 0,

        width,
        height,

        m: massB,

        vx: 0,
        vy: 0

      });

      collide = () =>
        resolveCircleRectangle(
          a,
          b,
          restitution
        );

    }

    // ======================================
    // INITIAL STATE
    // ======================================

    const P0 = momentum(a, b);

    const E0 = kineticEnergy(a, b);

    let previousEnergy = E0;

    let monotonic = true;

    // Repeated solver passes to check
    // that no additional KE is created.

    const contactDetected = collide();

    for (let j = 0; j < 4; j++) {

      if (j > 0) collide();

      const E = kineticEnergy(a, b);

      const increase = E - previousEnergy;

      maxEnergyIncrease = Math.max(
        maxEnergyIncrease,
        increase
      );

      if (increase > TOLERANCE) {

        monotonic = false;

      }

      previousEnergy = E;

    }

    // ======================================
    // FINAL STATE
    // ======================================

    const P1 = momentum(a, b);

    const E1 = kineticEnergy(a, b);

    const momentumError = Math.hypot(

      P1.x - P0.x,

      P1.y - P0.y

    );

    const relativeError = momentumError /

      Math.max(

        Math.hypot(P0.x, P0.y),

        1e-12

      );

    maxMomentumError = Math.max(

      maxMomentumError,

      momentumError

    );

    maxRelativeMomentumError = Math.max(

      maxRelativeMomentumError,

      relativeError

    );

    totalEnergyLost += E0 - E1;

    if (

      contactDetected &&

      momentumError < TOLERANCE &&

      monotonic &&

      finiteBody(a) &&

      finiteBody(b)

    ) {

      passed++;

    }

  }

  return {

    Collision: shape,

    Trials: TRIALS,

    Passed: passed,

    Failed: TRIALS - passed,

    'Max Momentum Error':

      maxMomentumError.toExponential(6),

    'Max Relative Error':

      maxRelativeMomentumError.toExponential(6),

    'Max KE Increase (J)':

      maxEnergyIncrease.toExponential(6),

    'Mean KE Lost (J)':

      (totalEnergyLost / TRIALS).toFixed(6)

  };

}

// ==========================================
// FREE RIGID-BODY ROTATION
// ==========================================

function freeRotation(Integrator) {

  const world = new World({

    integrator: new Integrator(),

    pairCollisions: false

  });

  world.setConservativeMode(true);

  const block = world.add(new Body({

    shape: 'rectangle',

    x: 0,
    y: 0,

    vx: 2,
    vy: 1,

    m: 3,

    width: 2,
    height: 1,

    angle: 0,

    omega: 4

  }));

  const duration = 60;

  const steps = Math.round(duration / DT);

  const L0 = world.totalAngularMomentum();

  const E0 = world.totalEnergy();

  let maxAngularError = 0;

  let maxEnergyError = 0;

  for (let i = 0; i < steps; i++) {

    world.step(DT);

    maxAngularError = Math.max(

      maxAngularError,

      Math.abs(
        world.totalAngularMomentum() - L0
      )

    );

    maxEnergyError = Math.max(

      maxEnergyError,

      Math.abs(
        world.totalEnergy() - E0
      )

    );

  }

  const expectedAngle = 4 * duration;

  const angleError = Math.abs(

    block.angle - expectedAngle

  );

  return {

    Integrator: Integrator.name,

    Steps: steps,

    'Angular Momentum Error':

      maxAngularError.toExponential(6),

    'Energy Error (J)':

      maxEnergyError.toExponential(6),

    'Angle Error (rad)':

      angleError.toExponential(6),

    Pass:

      maxAngularError < 1e-8 &&

      maxEnergyError < 1e-8 &&

      angleError < 1e-8 &&

      finiteBody(block)

  };

}

// ==========================================
// PERFORMANCE BENCHMARK
// ==========================================

function performanceTest(count) {

  const world = new World({

    integrator: new EulerCromer(),

    restitution: 0.8,

    pairCollisions: true,

    contactIterations: 4

  });

  const columns = Math.ceil(Math.sqrt(count));

  for (let i = 0; i < count; i++) {

    world.add(new Body({

      shape: 'circle',

      x: (i % columns) * 0.8,

      y: Math.floor(i / columns) * 0.8,

      vx: uniform(-1, 1),

      vy: uniform(-1, 1),

      m: 1,

      radius: 0.2

    }));

  }

  // Warm up JavaScript execution.

  for (let i = 0; i < 120; i++) {

    world.step(DT);

  }

  const steps = 1200;

  const start = performance.now();

  for (let i = 0; i < steps; i++) {

    world.step(DT);

  }

  const elapsed = performance.now() - start;

  const millisecondsPerStep = elapsed / steps;

  const realTimeBudget = DT * 1000;

  return {

    Bodies: count,

    Steps: steps,

    'Total Time (ms)':

      elapsed.toFixed(3),

    'ms/Step':

      millisecondsPerStep.toFixed(6),

    'Physics Steps/s':

      (1000 / millisecondsPerStep).toFixed(1),

    'Budget Used (%)':

      (
        millisecondsPerStep /
        realTimeBudget * 100
      ).toFixed(3),

    'Real-Time Physics':

      millisecondsPerStep < realTimeBudget,

    Finite:

      world.bodies.every(finiteBody)

  };

}

// ==========================================
// EXECUTE EXPERIMENTS
// ==========================================

console.log('\nPHYS 311 | EXTENDED VALIDATION');

console.log('================================');

console.log(`Random seed: ${SEED}`);

console.log('\nTEST 1: RANDOMIZED INELASTIC COLLISIONS');

console.table([

  randomizedCollisions('Circle-Circle'),

  randomizedCollisions('Circle-Rectangle')

]);

console.log('\nTEST 2: FREE RIGID-BODY ROTATION');

console.table(

  INTEGRATORS.map(freeRotation)

);

console.log('\nTEST 3: PERFORMANCE BENCHMARK');

console.log('Physics timestep: 1/240 s');

console.log('Contact iterations: 4');

console.table(

  [10, 25, 50, 100, 200].map(
    performanceTest
  )

);