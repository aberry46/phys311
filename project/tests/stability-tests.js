import { Body } from '../engine/body.js';
import { World } from '../engine/world.js';
import { Gravity } from '../engine/forces.js';

import {
  Euler,
  EulerCromer,
  VelocityVerlet
} from '../engine/integrators.js';

// ==========================================
// CONFIGURATION
// ==========================================

const DT = 1 / 240;
const G = 9.81;
const GROUND_Y = -4.5;
const CONTACT_ITERATIONS = 4;

const INTEGRATORS = [
  Euler,
  EulerCromer,
  VelocityVerlet
];

// ==========================================
// BUILD TEST SCENE
// ==========================================

function buildScene(Integrator, scenario, conservative) {

  const world = new World({
    integrator: new Integrator(),
    restitution: 0.35,
    pairCollisions: true,
    contactIterations: CONTACT_ITERATIONS
  });

  world.groundY = GROUND_Y;
  world.addForce(new Gravity(G));
  world.setConservativeMode(conservative);

  function addBlock(x, y, width, height) {

    return world.add(new Body({
      shape: 'rectangle',
      x,
      y,
      width,
      height,
      m: 3
    }));

  }

  const blocks = [

    addBlock(3, GROUND_Y + 1, 0.8, 2),
    addBlock(5, GROUND_Y + 1, 0.8, 2),
    addBlock(4, GROUND_Y + 2.25, 3.2, 0.5)

  ];

  if (scenario !== 'Idle') {

    world.add(new Body({
      shape: 'circle',
      x: -7,
      y: GROUND_Y + 0.6,
      radius: 0.25,
      m: 1,

      vx: scenario === 'Miss' ? -12 : 16,
      vy: scenario === 'Miss' ? 4 : 5

    }));

  }

  return { world, blocks };

}

// ==========================================
// GROUND PENETRATION
// ==========================================

function penetration(body) {

  const c = Math.cos(body.angle);
  const s = Math.sin(body.angle);

  const verticalExtent =
    Math.abs(s) * body.width / 2 +
    Math.abs(c) * body.height / 2;

  return Math.max(
    0,
    GROUND_Y - (body.pos.y - verticalExtent)
  );

}

// ==========================================
// RUN EXPERIMENT
// ==========================================

function runTest(Integrator, scenario, conservative) {

  const { world, blocks } =
    buildScene(Integrator, scenario, conservative);

  const duration = scenario === 'Impact' ? 30 : 60;
  const steps = Math.round(duration / DT);

  const E0 = world.totalEnergy();

  const initial = blocks.map(body => ({
    x: body.pos.x,
    y: body.pos.y,
    angle: body.angle
  }));

  let peakDrift = 0;
  let maxPenetration = 0;
  let maxAngle = 0;
  let maxDisplacement = 0;

  let collisionKE = 0;
  let collisionPE = 0;
  let integrationChange = 0;

  let finite = true;

  for (let i = 0; i < steps; i++) {

    const before = world.totalEnergy();

    world.step(DT);

    const after = world.totalEnergy();

    const dKE =
      world.lastCollisionKineticChange ?? 0;

    const dPE =
      world.lastCollisionPotentialChange ?? 0;

    collisionKE += dKE;
    collisionPE += dPE;

    integrationChange +=
      after - before - dKE - dPE;

    const drift =
      100 * Math.abs(after - E0) /
      Math.max(Math.abs(E0), 1e-12);

    peakDrift = Math.max(peakDrift, drift);

    for (let j = 0; j < blocks.length; j++) {

      const body = blocks[j];

      maxPenetration = Math.max(
        maxPenetration,
        penetration(body)
      );

      maxAngle = Math.max(
        maxAngle,
        Math.abs(body.angle - initial[j].angle)
      );

      maxDisplacement = Math.max(
        maxDisplacement,

        Math.hypot(
          body.pos.x - initial[j].x,
          body.pos.y - initial[j].y
        )
      );

      if (![

        body.pos.x,
        body.pos.y,
        body.vel.x,
        body.vel.y,
        body.angle,
        body.omega,
        after

      ].every(Number.isFinite)) {

        finite = false;

      }

    }

    if (!finite) break;

  }

  const E = world.totalEnergy();

  const finalDrift =
    100 * (E - E0) /
    Math.max(Math.abs(E0), 1e-12);

  const finalState = blocks.flatMap(body => [

    body.pos.x,
    body.pos.y,
    body.angle,
    body.vel.x,
    body.vel.y,
    body.omega

  ]);

  return {

    integrator: Integrator.name,
    scenario,
    conservative,
    finalState,

    report: {

      Integrator: Integrator.name,

      Mode: conservative
        ? 'Conservative'
        : 'Gameplay',

      Scenario: scenario,
      'Time (s)': world.time.toFixed(2),

      'Final Drift (%)': finalDrift.toFixed(5),
      'Peak Drift (%)': peakDrift.toFixed(5),

      'Penetration (m)':
        maxPenetration.toExponential(3),

      'Displacement (m)':
        maxDisplacement.toFixed(6),

      'Rotation (deg)':
        (maxAngle * 180 / Math.PI).toFixed(4),

      'Stack Upright':
        maxAngle < 0.15 &&
        maxDisplacement < 0.1,

      Finite: finite

    },

    ledger: {

      Integrator: Integrator.name,
      Scenario: scenario,

      Mode: conservative
        ? 'Conservative'
        : 'Gameplay',

      'Total Change (J)': (E - E0).toFixed(6),

      'Integration (J)':
        integrationChange.toFixed(6),

      'Collision KE (J)':
        collisionKE.toFixed(6),

      'Collision PE (J)':
        collisionPE.toFixed(6),

      'Ledger Residual (J)': (

        E - E0 -
        integrationChange -
        collisionKE -
        collisionPE

      ).toExponential(3)

    }

  };

}

// ==========================================
// EXECUTE TEST MATRIX
// ==========================================

console.log('\nPHYS 311 | STABILITY REGRESSION');
console.log('================================');
console.log(`DT: ${DT} s`);
console.log(`Contact iterations: ${CONTACT_ITERATIONS}`);

const results = [];

for (const conservative of [false, true]) {

  for (const Integrator of INTEGRATORS) {

    for (const scenario of ['Idle', 'Miss', 'Impact']) {

      results.push(

        runTest(
          Integrator,
          scenario,
          conservative
        )

      );

    }

  }

}

console.log('\nGAMEPLAY MODE');

console.table(

  results
    .filter(r => !r.conservative)
    .map(r => r.report)

);

console.log('\nCONSERVATIVE MODE');

console.table(

  results
    .filter(r => r.conservative)
    .map(r => r.report)

);

// ==========================================
// MISSED-SHOT REGRESSION
// ==========================================

const comparisons = [];

for (const conservative of [false, true]) {

  for (const Integrator of INTEGRATORS) {

    const idle = results.find(r =>
      r.integrator === Integrator.name &&
      r.scenario === 'Idle' &&
      r.conservative === conservative
    );

    const miss = results.find(r =>
      r.integrator === Integrator.name &&
      r.scenario === 'Miss' &&
      r.conservative === conservative
    );

    const difference = Math.max(

      ...idle.finalState.map((value, i) =>

        Math.abs(value - miss.finalState[i])

      )

    );

    comparisons.push({

      Integrator: Integrator.name,

      Mode: conservative
        ? 'Conservative'
        : 'Gameplay',

      'Maximum State Difference':
        difference.toExponential(6),

      Pass: difference < 1e-10

    });

  }

}

console.log('\nMISSED-SHOT REGRESSION');
console.table(comparisons);

console.log('\nENERGY LEDGER');
console.table(results.map(r => r.ledger));