# Beta Review Response

**PHYS 311 | Slingshot Destruction**

## Overview

Beta testing identified several issues involving resting-contact stability, energy conservation, and numerical integrator selection.

The feedback was used to guide the final numerical regression experiments and interface improvements.

## Feedback 1: Conservative-Mode Energy Drift

### Feedback

A reviewer observed approximately 14% energy growth over 30 seconds using Velocity Verlet after launching a projectile.

The reviewer also observed approximately 50% energy growth over 15 seconds using Euler without launching a projectile.

### Investigation

Separate integration and collision energy measurements were evaluated to identify the origin of the energy growth.

The numerical experiments demonstrated that elastic collision impulses could conserve kinetic energy while positional collision corrections introduced gravitational potential energy.

### Response

The final implementation retains conservative-mode contact correction tolerances and exposes detailed energy diagnostics.

Mechanical energy is now separated into translational kinetic energy, rotational kinetic energy, and potential energy.

### Outcome

The 60-second conservative idle tests produced the following final energy drift:

| Integrator | Final Drift |
| --- | ---: |
| Euler | +171.82911% |
| Euler-Cromer | +3.17307% |
| Velocity Verlet | +67.88281% |

These tests confirm that conservative-mode multi-contact energy drift remains a meaningful limitation.

### Status

Partially addressed. The source of the energy growth is better understood and documented, but complete conservative contact stabilization was deferred.

## Feedback 2: Structures Collapse Without Direct Impact

### Feedback

The reviewer observed that structures could become unstable without a direct projectile collision, including cases in which a projectile was launched away from the structure.

### Investigation

An automated stability regression compared three scenarios:

- Idle structure.
- Projectile launched without structural contact.
- Projectile launched into the structure.

All three integrators were evaluated in gameplay and conservative modes.

### Response

Low-speed restitution handling and resting-contact resolution were revised in normal gameplay.

Two nearly resting contact points are combined into a midpoint contact to reduce unnecessary rotational impulses.

### Outcome

Euler-Cromer idle stability improved as follows:

| Measurement | Before | After |
| --- | ---: | ---: |
| Maximum displacement | 0.241519 m | 0.019686 m |
| Final energy drift | 0.29073% | 0.01456% |
| Maximum rotation | 0.7179 degrees | 0.3463 degrees |

All six idle and missed-shot gameplay configurations remained upright.

All six idle-versus-missed-shot comparisons, including conservative mode, produced identical final structural states.

### Status

Addressed for the tested normal gameplay configurations.

Conservative-mode structures can still become unstable independently of projectile contact.

## Feedback 3: Default Numerical Integrator

### Feedback

The reviewer indicated that Euler-Cromer appeared more stable than Velocity Verlet for the slingshot experiment and suggested changing the default integrator.

### Response

The three available integrators were evaluated using analytical convergence studies, isolated energy conservation experiments, and resting-contact stress tests.

### Outcome

| Integrator | Gameplay Idle Displacement |
| --- | ---: |
| Euler | 0.030276 m |
| Euler-Cromer | 0.019686 m |
| Velocity Verlet | 0.047255 m |

Euler-Cromer produced the smallest maximum displacement in the tested gameplay configuration.

Velocity Verlet remained the most accurate integrator for the smooth harmonic oscillator experiment.

### Status

Implemented. Euler-Cromer is now the default gameplay integrator, while all three methods remain selectable.

## Additional Final Improvements

Beyond the numerical feedback, the final development phase introduced:

- A redesigned scientific dashboard.
- Adjustable projectile mass, angle, and initial velocity.
- An interactive structure builder.
- Six predefined structure configurations.
- Geometric overlap validation.
- Independent energy-component visualization.
- Additional scientific display settings.
- Improved target activation feedback.
- Expanded numerical regression testing.

These additions improve the simulation's usefulness as an educational physics laboratory.

## Deferred Changes

A complete conservative persistent-contact solver was not implemented.

Although this could improve sustained-contact energy conservation, it would require substantial redesign of the existing collision architecture.

The limitation is explicitly documented in the final validation report and decision log.

## Final Regression Results

| Validation Category | Result |
| --- | --- |
| Fundamental physics checks | 7/7 passed |
| Structure architecture and geometry | 29/29 passed |
| Randomized inelastic collision trials | 2,000/2,000 passed |
| Free rigid-body rotation | 3/3 passed |
| Missed-shot comparisons | 6/6 passed |
| Finite-state stress simulations | 18/18 remained finite |

## Conclusion

The beta feedback helped identify the distinction between isolated collision correctness and the stability of sustained rigid-body contact.

The final project demonstrates improved normal gameplay stability, clearer numerical diagnostics, and expanded experimental functionality.

Conservative multi-contact energy drift remains an acknowledged limitation and a potential direction for future development.