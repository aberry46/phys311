
# Numerical Validation

**PHYS 311 | Slingshot Destruction**

## 1. Objective

The physics engine was evaluated through analytical comparisons, conservation experiments, numerical convergence studies, randomized collisions, resting-contact tests, and computational performance benchmarks.

The objective was to determine whether the simulation reproduces expected physical behavior within reasonable numerical tolerances and to identify conditions under which the numerical model becomes unreliable.

## 2. Numerical Configuration

| Parameter | Value |
| --- | --- |
| Default timestep | 1/240 s |
| Slingshot contact iterations | 4 |
| Gravitational acceleration | 9.81 m/s² |
| Default integrator | Euler-Cromer |
| Default restitution | 0.35 |
| Randomized test seed | 311 |

Tests were executed locally using Node.js v23.7.0.

## 3. Fundamental Physics Validation

Five numerical experiments produced seven individual validation checks.

| Test | Measured Result | Tolerance | Status |
| --- | --- | --- | --- |
| Linear momentum conservation | 0 kg·m/s error | 1 × 10⁻⁹ kg·m/s | PASS |
| Elastic collision energy | 0 J error | 1 × 10⁻⁸ J | PASS |
| Angular momentum conservation | 2.22044605 × 10⁻¹⁶ kg·m²/s error | 1 × 10⁻⁸ kg·m²/s | PASS |
| Analytical projectile range | 0.00001240% error | 0.5% | PASS |
| Projectile position at t = 1 s | 3.42409772 × 10⁻¹⁴ m error | 0.01 m | PASS |
| Inelastic momentum conservation | 4.44089210 × 10⁻¹⁶ kg·m/s error | 1 × 10⁻⁹ kg·m/s | PASS |
| Inelastic energy dissipation | 6.33661679 J lost | Positive energy loss | PASS |

**Result: 7/7 checks passed.**

### 3.1 Projectile Range

For a projectile launched at 10 m/s and 45 degrees, the expected analytical range is

    R = v₀² sin(2θ) / g

| Quantity | Value |
| --- | ---: |
| Analytical range | 10.19367992 m |
| Simulated range | 10.19367865 m |
| Relative error | 0.00001240% |

The simulated projectile trajectory closely agrees with the analytical solution.

### 3.2 Inelastic Collision

| Quantity | Value |
| --- | ---: |
| Initial kinetic energy | 10.500000 J |
| Final kinetic energy | 4.163383 J |
| Kinetic energy lost | 6.336617 J |
| Percentage energy lost | 60.348731% |
| Momentum error | 4.44089210 × 10⁻¹⁶ kg·m/s |

The collision dissipates kinetic energy while conserving linear momentum within floating-point precision.

## 4. Timestep Convergence

Constant-acceleration projectile motion is reproduced almost exactly by Velocity Verlet and is therefore insufficient for determining its general convergence order.

A harmonic oscillator was selected as a more meaningful convergence experiment.

### Experimental Parameters

| Parameter | Value |
| --- | --- |
| Mass | 1 kg |
| Spring constant | 1 N/m |
| Initial displacement | 1 m |
| Initial velocity | 0 m/s |
| Final simulation time | 2 s |
| Exact final position | 1.5838531635 m |
| Exact final velocity | -0.9092974268 m/s |

The position error was evaluated against both the analytical solution and the finest numerical timestep.

### 4.1 Analytical Position Error

| Timestep (s) | Euler Error (m) | Euler-Cromer Error (m) | Velocity Verlet Error (m) |
| --- | ---: | ---: | ---: |
| 1/60 | 6.821725e-3 | 7.598710e-3 | 2.104910e-5 |
| 1/120 | 3.439811e-3 | 3.794024e-3 | 5.262172e-6 |
| 1/240 | 1.726979e-3 | 1.895688e-3 | 1.315537e-6 |
| 1/480 | 8.652379e-4 | 9.475141e-4 | 3.288838e-7 |
| 1/960 | 4.330535e-4 | 4.736747e-4 | 8.222091e-8 |
| 1/1920 | 2.166350e-4 | 2.368168e-4 | 2.055522e-8 |

### 4.2 Error Relative to Finest Timestep

| Timestep (s) | Euler (m) | Euler-Cromer (m) | Velocity Verlet (m) |
| --- | ---: | ---: | ---: |
| 1/60 | 6.605090e-3 | 7.361894e-3 | 2.102854e-5 |
| 1/120 | 3.223176e-3 | 3.557208e-3 | 5.241617e-6 |
| 1/240 | 1.510344e-3 | 1.658871e-3 | 1.294981e-6 |
| 1/480 | 6.486028e-4 | 7.106973e-4 | 3.083285e-7 |
| 1/960 | 2.164184e-4 | 2.368579e-4 | 6.166569e-8 |
| 1/1920 | 0 | 0 | 0 |

### 4.3 Measured Convergence Order

The convergence order was evaluated from analytical position errors at successively smaller timesteps.

    p = log(error_coarse / error_fine) / log(2)

| Integrator | Expected Order | Measured Order | Status |
| --- | ---: | ---: | --- |
| Euler | 1 | 0.99572 | PASS |
| Euler-Cromer | 1 | 1.00072 | PASS |
| Velocity Verlet | 2 | 2.00001 | PASS |

Halving the timestep approximately halves the error for Euler and Euler-Cromer and reduces the error by a factor of four for Velocity Verlet.

The measured convergence orders agree with the theoretical numerical methods.

## 5. Long-Duration Energy Conservation

The harmonic oscillator was simulated for 60 seconds using a fixed timestep of 1/240 s.

Each integrator completed 14,400 physics steps.

| Integrator | Final Energy Drift (%) | Peak Absolute Drift (%) |
| --- | ---: | ---: |
| Euler | +28.40226302 | 28.40226302 |
| Euler-Cromer | -0.12089498 | 0.20876827 |
| Velocity Verlet | -0.00004034 | 0.00043403 |

All three simulations remained numerically finite.

Euler exhibited substantial energy growth, while Euler-Cromer maintained bounded energy oscillations. Velocity Verlet demonstrated the strongest energy conservation for the smooth oscillator experiment.

These results do not imply that Velocity Verlet is necessarily the most stable method for discontinuous multi-contact rigid-body collisions.

## 6. Randomized Inelastic Collision Validation

Randomized collision experiments evaluated momentum conservation and kinetic energy dissipation.

The experiments varied projectile velocities, masses, dimensions, offsets, and restitution using random seed 311.

| Collision Type | Trials | Passed | Failed |
| --- | ---: | ---: | ---: |
| Circle-circle | 1000 | 1000 | 0 |
| Circle-rectangle | 1000 | 1000 | 0 |
| Total | 2000 | 2000 | 0 |

| Measurement | Circle-Circle | Circle-Rectangle |
| --- | ---: | ---: |
| Maximum momentum error (kg·m/s) | 2.842171e-14 | 1.445850e-14 |
| Maximum relative momentum error | 5.243162e-16 | 4.567884e-16 |
| Maximum kinetic energy increase (J) | 0 | 0 |
| Mean kinetic energy lost (J) | 57.390832 | 52.716947 |

All 2,000 randomized collisions conserved momentum within the specified tolerance and produced no kinetic energy increase.

The randomized tests cover isolated circle-circle and circle-rectangle collisions. They do not establish equivalent guarantees for arbitrary rotated rectangles or sustained multi-body contacts.

## 7. Free Rigid-Body Rotation

An isolated rectangular rigid body was simulated without external forces or torques for 60 seconds.

| Parameter | Value |
| --- | --- |
| Mass | 3 kg |
| Width | 2 m |
| Height | 1 m |
| Initial angular velocity | 4 rad/s |
| Moment of inertia | 1.25 kg·m² |
| Angular momentum | 5 kg·m²/s |
| Expected final rotation | 240 rad |

| Integrator | Angular Momentum Error | Energy Error (J) | Angular Position Error (rad) |
| --- | ---: | ---: | ---: |
| Euler | 0 | 0 | 8.313350e-11 |
| Euler-Cromer | 0 | 0 | 8.313350e-11 |
| Velocity Verlet | 0 | 0 | 8.313350e-11 |

All three integrators preserved the isolated body's angular momentum and energy to the reported numerical precision.

## 8. Resting-Contact and Gameplay Stability

A three-block structure was tested using all three integrators in normal gameplay and conservative modes.

Three scenarios were evaluated:

1. Idle: no projectile launched.
2. Miss: projectile launched without contacting the structure.
3. Impact: projectile launched into the structure.

Idle and missed-shot tests ran for 60 seconds. Impact tests ran for 30 seconds.

### 8.1 Normal Gameplay

| Integrator | Scenario | Final Energy Change (%) | Maximum Displacement (m) | Maximum Rotation (deg) | Upright |
| --- | --- | ---: | ---: | ---: | --- |
| Euler | Idle | +0.03082 | 0.030276 | 0.0978 | Yes |
| Euler | Miss | -39.53011 | 0.030276 | 0.0978 | Yes |
| Euler | Impact | -57.37508 | 3.142586 | 47.3256 | No |
| Euler-Cromer | Idle | +0.01456 | 0.019686 | 0.3463 | Yes |
| Euler-Cromer | Miss | -39.54015 | 0.019686 | 0.3463 | Yes |
| Euler-Cromer | Impact | -74.61314 | 2.948826 | 90.3456 | No |
| Velocity Verlet | Idle | +0.24843 | 0.047255 | 0.7286 | Yes |
| Velocity Verlet | Miss | -39.40149 | 0.047255 | 0.7286 | Yes |
| Velocity Verlet | Impact | -76.61469 | 4.053205 | 90.3450 | No |

All gameplay idle and missed-shot structures remained upright under the specified displacement and rotation criteria.

All three impact experiments disrupted the initial upright structure as intended.

Negative energy changes during missed-shot and impact experiments include intentional dissipation through friction and inelastic collisions.

### 8.2 Resting-Contact Improvement

Following beta feedback, low-speed resting-contact handling was revised.

The final implementation suppresses low-speed restitution and combines two nearly resting contact points into a midpoint contact in normal gameplay.

Euler-Cromer idle results:

| Measurement | Baseline | Final |
| --- | ---: | ---: |
| Final energy drift (%) | 0.29073 | 0.01456 |
| Maximum displacement (m) | 0.241519 | 0.019686 |
| Maximum rotation (deg) | 0.7179 | 0.3463 |
| Maximum ground penetration (m) | 2.901e-5 | 4.816e-5 |

Maximum block displacement decreased by approximately 91.85%.

Euler-Cromer was selected as the default gameplay integrator because it demonstrated the smallest maximum displacement and final energy drift in the final idle configuration.

### 8.3 Conservative Mode

Conservative mode uses elastic restitution and disables collision friction. Numerical position corrections remain active.

| Integrator | Idle Final Drift (%) | Idle Peak Drift (%) | Stack Upright |
| --- | ---: | ---: | --- |
| Euler | +171.82911 | 171.82911 | No |
| Euler-Cromer | +3.17307 | 3.52851 | No |
| Velocity Verlet | +67.88281 | 67.88281 | No |

Conservative-mode multi-contact stability remains an unresolved limitation.

The comparatively low net Euler-Cromer energy drift does not guarantee a physically stable structure. Its numerical integration losses partially offset energy added during positional corrections.

### 8.4 Missed-Shot Independence

The final structural states from idle and missed-shot experiments were compared.

| Integrator | Mode | Maximum State Difference |
| --- | --- | ---: |
| Euler | Gameplay | 0 |
| Euler-Cromer | Gameplay | 0 |
| Velocity Verlet | Gameplay | 0 |
| Euler | Conservative | 0 |
| Euler-Cromer | Conservative | 0 |
| Velocity Verlet | Conservative | 0 |

**Result: 6/6 missed-shot independence comparisons passed.**

Within these controlled configurations, a projectile that did not contact the structure did not alter its final state.

This does not imply that conservative structures remain stable independently of projectile contact.

## 9. Energy Accounting

Energy changes were decomposed into numerical integration, collision-phase kinetic energy changes, and collision-phase potential energy changes.

    ΔE = ΔE_integration + ΔK_collision + ΔU_collision

### Conservative Idle Experiment

| Integrator | Integration (J) | Collision KE Change (J) | Collision PE Change (J) | Net Change (J) |
| --- | ---: | ---: | ---: | ---: |
| Euler | +108.265613 | Approximately 0 | +106.653944 | +214.919557 |
| Euler-Cromer | -108.265612 | Approximately 0 | +112.234415 | +3.968803 |
| Velocity Verlet | Approximately 0 | Approximately 0 | +84.906121 | +84.906121 |

The conservative collision impulses produced approximately zero kinetic energy change at the reported precision.

However, position corrections introduced gravitational potential energy by changing body heights. This explains why the full conservative simulation can exhibit energy drift despite elastic impulse conservation.

The energy ledger separates these numerical contributions. Its near-zero residual verifies internal bookkeeping consistency, not physical correctness.

## 10. Structure Builder Validation

The editable structure architecture was evaluated through 29 automated checks.

| Category | Passed | Total |
| --- | ---: | ---: |
| Configuration architecture | 15 | 15 |
| Geometric overlap detection | 8 | 8 |
| Preset overlap validation | 6 | 6 |
| Total | 29 | 29 |

Validated behavior includes:

- Independent configuration copies.
- Reconstruction of initial conditions.
- Correct rigid-body moment of inertia.
- Rotated rectangle selection.
- Ground and build-area constraints.
- Rejection of negative mass.
- Circle-circle and circle-rectangle intersection detection.
- Rotated rectangle intersection detection.
- Acceptance of touching solid bodies.
- Non-solid impact sensor handling.

All six predefined structure configurations passed solid-body overlap validation.

![Structure Builder](figures/builder.png)

## 11. Computational Performance

Headless performance was evaluated over 1,200 physics steps at a timestep of 1/240 s with four contact iterations.

The available computation budget is approximately 4.1667 ms per physics step.

| Bodies | Time per Step (ms) | Physics Steps per Second | Budget Used (%) |
| ---: | ---: | ---: | ---: |
| 10 | 0.004223 | 236798.5 | 0.101 |
| 25 | 0.012290 | 81365.9 | 0.295 |
| 50 | 0.042192 | 23701.4 | 1.013 |
| 100 | 0.162870 | 6139.9 | 3.909 |
| 200 | 0.637492 | 1568.6 | 15.300 |

All tested configurations remained finite and completed physics calculations faster than the required simulation rate.

The measurements show increasing computational cost as body count increases, consistent with the pairwise collision architecture.

These benchmarks exclude browser rendering, user-interface updates, and additional costs associated with complex multi-contact structures.

## 12. Browser Demonstration

The final browser interface demonstrated projectile aiming, structural collapse, target detection, custom structure construction, and energy analysis.

### Projectile Aiming

![Projectile Aiming](figures/aiming.png)

### Target Activation

![Target Activation](figures/impact.png)

### Mechanical Energy Analysis

![Energy Analysis](figures/energy-analysis.png)

The energy graph demonstrates the exchange of kinetic and potential energy, rotational energy generated during collisions, and mechanical energy dissipation during normal gameplay.

These screenshots demonstrate representative browser behavior rather than exhaustive cross-device testing.

## 13. Reproduction Instructions

From the `project/` directory, execute:

```bash
node tests/validation.js
node tests/convergence.js
node tests/extended-validation.js
node tests/stability-tests.js
node tests/structure-tests.js
node tests/contact-diagnostics.js
```

Saved numerical evidence is available in `results/`.

Historical baseline and revision outputs are retained to document the development process.

## 14. Limitations

- Conservative-mode multi-contact energy conservation remains imperfect.
- Position corrections may introduce artificial potential energy.
- Discrete collision detection may miss sufficiently fast or thin-body collisions.
- Randomized isolated collision tests do not cover every possible contact configuration.
- The structure editor validates geometry but cannot guarantee structural stability.
- Headless performance results exclude graphics and interface overhead.
- Energy measurement baselines reset when tracked bodies are added or removed.
- Extensive mobile and cross-browser testing remains incomplete.

## 15. Conclusion

The final numerical regression suite confirms that the simulation reproduces analytical projectile motion, expected numerical convergence orders, isolated momentum conservation, rotational dynamics, and inelastic energy dissipation.

All seven fundamental physics checks, 29 structure checks, and 2,000 randomized collision trials passed. All 18 stress simulations remained finite.

Normal gameplay demonstrates substantially improved resting-contact stability. Conservative-mode sustained multi-contact behavior remains the principal numerical limitation.

The simulation is suitable as an interactive educational rigid-body physics laboratory within its documented numerical and computational limits.