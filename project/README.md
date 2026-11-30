# Slingshot Destruction

**PHYS 311 | Final Project**  
**University of Tennessee, Knoxville**

[Live Simulation](https://aberry46.github.io/phys311/project/index.html) |
[Source Code](https://github.com/aberry46/phys311/tree/main/project) |
[Numerical Validation](VALIDATION.md)

## Overview

Slingshot Destruction is an interactive two-dimensional rigid-body physics laboratory inspired by Angry Birds. Users launch projectiles into engineered structures, construct custom experiments, and investigate projectile motion, rotational dynamics, momentum transfer, collision impulses, and mechanical energy.

The simulation extends the modular JavaScript physics engine developed throughout PHYS 311.

![Simulation Dashboard](figures/dashboard.png)

## Features

- Interactive slingshot launching with analytical trajectory prediction.
- Adjustable projectile mass, launch angle, and initial velocity.
- Circle-circle, circle-rectangle, and rectangle-rectangle collisions.
- Translational and rotational rigid-body dynamics.
- Adjustable coefficient of restitution.
- Static impact sensors and target detection.
- Interactive structure construction and six predefined configurations.
- Euler, Euler-Cromer, and Velocity Verlet integrators.
- Real-time energy, momentum, and performance diagnostics.
- Independent energy curves and scientific visualization controls.
- Fixed-timestep simulation with pause, step, and reset functionality.

## Controls

| Action | Control |
| --- | --- |
| Aim and launch | Drag the slingshot backward and release |
| Precise launch | Enter numerical parameters and select Launch Projectile |
| Adjust launch angle | W / S |
| Adjust launch power | A / D |
| Keyboard launch | Enter |
| Cancel aiming | Esc |
| Pause or resume | Space |
| Single physics step | Period (.) while paused |
| Reset experiment | R |
| Adjust simulation speed | + / - |
| Edit structure | Build Structure button |

![Projectile Aiming](figures/aiming.png)

## Structure Builder

Build Mode pauses the physics simulation and allows users to construct custom experimental configurations.

Users can add columns, beams, blocks, spheres, and impact sensors; adjust mass, dimensions, rotation, and position; duplicate or delete objects; and enable grid snapping.

| Builder control | Action |
| --- | --- |
| Click or touch | Select an object |
| Drag | Reposition an object |
| Arrow keys | Translate selected object |
| Q / E | Rotate selected object |
| Delete | Remove selected object |
| Esc | Clear selection |
| Run Experiment | Initialize the custom simulation |

The editor calculates each dynamic object's moment of inertia and checks for overlapping solid bodies before allowing the experiment to begin.

Custom structures are retained during the current browser session. Reset reconstructs the selected initial configuration, while refreshing the page restores the default structure.

![Structure Builder](figures/builder.png)

## Physics Model

The simulation uses Newtonian mechanics and impulse-based rigid-body collisions.

### Projectile Motion

Uniform gravitational acceleration:

    g = 9.81 m/s²

Analytical trajectory prediction:

    x(t) = x₀ + v₀ cos(θ)t
    y(t) = y₀ + v₀ sin(θ)t - ½gt²

### Translational and Rotational Dynamics

    F = ma
    τ = Iα

Moment of inertia for rectangular bodies:

    I = m(w² + h²)/12

Moment of inertia for solid circular bodies:

    I = mr²/2

### Collision Response

Collisions exchange linear and angular momentum through contact impulses.

    Δp = J
    ΔL = r × J

Restitution controls the normal collision response. Normal gameplay also includes friction and low-speed resting-contact stabilization.

### Mechanical Energy

    K_trans = ½mv²
    K_rot = ½Iω²
    U_gravity = mgh

    E = K_trans + K_rot + U

System energy includes the appropriate potential-energy contributions for the selected experiment.

The energy analysis panel independently displays total mechanical energy, translational kinetic energy, rotational kinetic energy, and potential energy.

![Energy Analysis](figures/energy-analysis.png)

## Numerical Configuration

| Parameter | Value |
| --- | --- |
| Physics timestep | 1/240 s |
| Default integrator | Euler-Cromer |
| Slingshot contact iterations | 4 |
| Default projectile mass | 1 kg |
| Maximum launch velocity | 17.5 m/s |
| Default restitution | 0.35 |
| Maximum structure objects | 30 |
| Maximum retained projectiles | 20 |

## Validation

The final numerical regression suite produced the following results:

| Validation | Result |
| --- | --- |
| Fundamental physics checks | 7/7 passed |
| Structure and overlap checks | 29/29 passed |
| Randomized inelastic collisions | 2,000/2,000 passed |
| Free rigid-body rotation | 3/3 passed |
| Missed-shot independence | 6/6 passed |
| Finite-state stress simulations | 18/18 remained finite |

Measured numerical convergence orders:

| Integrator | Expected | Measured |
| --- | ---: | ---: |
| Euler | 1 | 0.99572 |
| Euler-Cromer | 1 | 1.00072 |
| Velocity Verlet | 2 | 2.00001 |

See [VALIDATION.md](VALIDATION.md) for experimental configurations, tolerances, quantitative results, and limitations.

![Successful Projectile Impact](figures/impact.png)

## Run Locally

From the repository's `project/` directory:

```bash
python -m http.server 8000
```

Open:

http://localhost:8000/index.html

The application runs directly in a modern browser using JavaScript ES modules. No additional JavaScript packages are required.

### Run Numerical Tests

Node.js is required for headless numerical validation.

```bash
node tests/validation.js
node tests/convergence.js
node tests/extended-validation.js
node tests/stability-tests.js
node tests/structure-tests.js
node tests/contact-diagnostics.js
```

## Project Architecture

```text
project/
├── engine/       Numerical physics engine
├── render/       Rendering and instrumentation
├── tests/        Automated numerical experiments
├── results/      Saved validation evidence
├── figures/      Application screenshots
├── spike/        Original physics prototype
├── builder.js
├── structure.js
├── interaction.js
├── input.js
├── main.js
├── index.html
└── style.css
```

## Known Limitations

- Conservative-mode sustained multi-contact configurations can exhibit significant numerical energy drift.
- Positional collision corrections can introduce artificial changes in gravitational potential energy.
- Discrete collision detection does not guarantee accurate results for arbitrarily high velocities or extreme geometries.
- Normal gameplay intentionally dissipates mechanical energy.
- Energy measurement baselines reset when projectiles are launched or removed.
- Computational performance depends on body count, contact complexity, and browser rendering overhead.
- Custom configurations are not permanently saved.
- Comprehensive cross-device and mobile verification remains incomplete.

## Supporting Documentation

- [VALIDATION.md](VALIDATION.md): Numerical experiments and measured results.
- [DECISIONS.md](DECISIONS.md): Engineering decisions and trade-offs.
- [REVIEW-RESPONSE.md](REVIEW-RESPONSE.md): Beta feedback and resulting improvements.
- [PROGRESS.md](PROGRESS.md): Development history.

## Credits

Developed by Alexander Berry for PHYS 311 at the University of Tennessee, Knoxville.

The simulation builds upon the numerical methods and modular physics-engine architecture developed during the course.