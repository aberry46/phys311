# Engineering Decision Log

**PHYS 311 | Slingshot Destruction**

This document records the major implementation decisions, their motivations, and the associated engineering trade-offs.

## Decision 1: Preserve the Modular Physics Engine

**Planned:** Extend the numerical physics engine developed throughout the course.

**Did:** Retained independent modules for bodies, forces, integrators, collisions, world management, rendering, and interactions.

**Why:** Modular implementation allows individual physical behaviors to be tested independently and reduces the risk of unrelated changes introducing numerical errors.

## Decision 2: Fixed-Timestep Integration

**Planned:** Maintain consistent numerical behavior independently of rendering performance.

**Did:** Used a fixed timestep of 1/240 s with an accumulator-based animation loop.

**Why:** Variable frame durations can introduce inconsistent integration errors and undermine numerical comparisons.

**Trade-off:** Slow browser frames may cause simulated time to fall behind real time.

## Decision 3: Contact Iteration Count

**Planned:** Improve contact resolution for stacked rigid bodies.

**Did:** Evaluated one, four, and eight contact iterations and selected four for the slingshot experiment.

**Why:** Four iterations provided a reasonable compromise between penetration correction, numerical stability, and computational cost.

## Decision 4: Improve Resting-Contact Stability

**Planned:** Reduce spontaneous structural motion and improve the stability of resting blocks.

**Did:** Revised low-speed restitution handling and combined two nearly resting contact points into a midpoint contact during normal gameplay.

**Why:** Repeated low-speed impulses and sequential contact corrections caused unnecessary rotation and displacement.

In the Euler-Cromer idle experiment, maximum displacement decreased from 0.241519 m to 0.019686 m, an improvement of approximately 91.85%.

**Trade-off:** Maximum ground penetration increased slightly from 0.02901 mm to 0.04816 mm in the tested configuration.

## Decision 5: Preserve the Conservative Collision Experiment

**Planned:** Provide an elastic, frictionless comparison mode.

**Did:** Preserved restitution of one and disabled collision friction in conservative mode. Earlier conservative-specific positional correction tolerances were retained.

**Why:** The mode illustrates the distinction between ideal elastic collision impulses and the numerical behavior of a complete discrete contact solver.

**Trade-off:** Sustained multi-contact energy drift and structural instability remain unresolved.

A complete persistent-contact or constraint-based solver was deferred.

## Decision 6: Select Euler-Cromer as the Default

**Planned:** Initially use Velocity Verlet as the primary numerical integrator.

**Did:** Changed the default integrator to Euler-Cromer following peer feedback and comparative stability testing.

**Why:** Velocity Verlet demonstrated superior energy conservation for smooth oscillator motion, but Euler-Cromer produced the smallest resting-structure displacement and final energy drift in the final gameplay idle experiment.

All three integrators remain available for scientific comparison.

## Decision 7: Separate Gameplay and Conservative Energy Measurements

**Planned:** Display energy conservation diagnostics.

**Did:** Distinguished mechanical energy change during gameplay from energy drift during conservative tests.

**Why:** Inelastic restitution and friction intentionally dissipate mechanical energy. Applying a conservative energy tolerance to normal gameplay would be misleading.

Energy was additionally decomposed into translational kinetic, rotational kinetic, and potential energy.

## Decision 8: Introduce an Editable Structure Configuration

**Planned:** Initially provide a fixed collapsible structure.

**Did:** Added an independent configuration architecture supporting custom structures, adjustable object geometry, mass, rotation, impact sensors, and six presets.

**Why:** Custom experimental configurations allow investigation of structural stability, mass distribution, rotational inertia, and momentum transfer.

Live physics bodies are reconstructed from configuration objects rather than directly modifying the original configuration.

**Trade-off:** Custom structures remain in memory only and are lost when the browser refreshes.

## Decision 9: Separate Build Mode from Simulation Mode

**Planned:** Allow users to modify structures interactively.

**Did:** Created a paused Build Mode with object selection, dragging, duplication, deletion, property editing, and geometric validation.

**Why:** Editing live physics bodies would introduce uncontrolled changes in energy and momentum. Separate modes maintain clearly defined experimental initial conditions.

Solid-body overlap detection prevents invalid initial intersections.

**Trade-off:** Geometrically valid configurations are not necessarily mechanically stable.

## Decision 10: Preserve Traditional and Numerical Launch Controls

**Planned:** Implement an interactive slingshot launcher.

**Did:** Retained pointer and keyboard launching while adding numerical mass, angle, and velocity inputs.

**Why:** Traditional launching provides intuitive gameplay, while numerical controls permit reproducible experiments.

Initial momentum and kinetic energy are calculated directly from the configured launch parameters.

The maximum launch speed remains 17.5 m/s.

## Decision 11: Develop a Scientific Dashboard

**Planned:** Improve the appearance and accessibility of the browser interface.

**Did:** Introduced a Tennessee-inspired visual design, live instrumentation, contextual controls, expandable analysis panels, scientific visualization toggles, and an object inspector.

**Why:** The simulation should remain accessible as an interactive game without overwhelming users with technical diagnostics.

Detailed scientific measurements remain available when needed.

## Decision 12: Keep Visual Effects Independent of Physics

**Planned:** Improve feedback when a target is activated.

**Did:** Added expanding rings and decorative particles triggered by target activation.

**Why:** Visual feedback improves clarity without modifying collision forces, momentum, or energy.

**Trade-off:** General collision impulse visualization and physically simulated debris were deferred.

## Decision 13: Limit Computational Growth

**Planned:** Support repeated launching and custom structures.

**Did:** Limited editable structures to 30 objects and retained projectiles to 20. Escaped projectiles are removed.

The animation loop also limits wall-clock catch-up to 50 ms and 30 physics steps per frame.

**Why:** Pairwise collision complexity increases with body count. These limits prevent uncontrolled computational growth.

**Trade-off:** Older projectiles may be removed while still moving, and heavily throttled simulations may progress slower than real time.

## Decision 14: Expand Numerical Validation

**Planned:** Evaluate the physical behavior of the original project proposal.

**Did:** Extended the original seven checks with convergence studies, 2,000 randomized collision trials, free-rotation tests, 18 stress simulations, 29 structure tests, and body-count performance benchmarks.

**Why:** Isolated conservation checks alone cannot establish stability across complex contact configurations.

The expanded test suite identifies both successful numerical behavior and unresolved limitations.

## Decision 15: Freeze Major Feature Development

**Planned:** Complete the final project within the course schedule.

**Did:** Finalized the core rigid-body simulation, structure editor, launch instrumentation, visualization controls, and energy analysis.

**Why:** Additional major physics features would increase development risk and reduce the time available for verification and documentation.

## Deferred Features

| Feature | Reason |
| --- | --- |
| Persistent-contact constraint solver | Requires substantial numerical redesign |
| Continuous collision detection | Beyond the final project scope |
| Permanent structure saving | Not necessary for the educational workflow |
| Physical fragmentation | Adds significant collision complexity |
| General collision impulse visualization | Requires additional solver instrumentation |
| Extensive cross-device optimization | Limited testing time |

## Final Assessment

The final implementation prioritizes reproducible physical experiments, intuitive interaction, numerical transparency, and modular software architecture.

The primary unresolved numerical issue is conservative-mode sustained multi-contact stability. Rather than conceal this limitation, the simulation provides diagnostics and supporting validation results that explain its origin.