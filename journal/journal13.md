# Final Reflection

**Alexander Steven Berry**  
**PHYS 311 | Fall 2026**

## 1. What I Built

For my final project, I developed *Slingshot Destruction*, an interactive rigid-body physics simulation inspired by Angry Birds. My original Week 11 proposal focused on developing a projectile launcher capable of interacting with structures through translational and rotational collisions. Although the fundamental concept remained consistent, the final implementation expanded considerably beyond my original expectations.

The project evolved into a more comprehensive physics laboratory featuring customizable structures, six predefined configurations, adjustable physical parameters, three numerical integrators, and numerous scientific visualization tools. As reflected in my [DECISIONS.md](DECISIONS.md), the development process required balancing additional functionality against numerical reliability and the time available. One of the most significant decisions was prioritizing normal gameplay stability while deferring the implementation of a complete conservative persistent-contact solver. I ultimately wanted to create something that was both entertaining and scientifically meaningful.

## 2. The Hardest Bug

The most challenging bug I encountered involved the accumulation of mechanical energy during sustained rigid-body contact. Structures could gradually become unstable or collapse without being directly impacted by a projectile. Initially, this behavior was particularly frustrating because the isolated collision validation experiments demonstrated conservation of momentum and energy to numerical precision.

To diagnose the problem, I separated the contributions of translational kinetic energy, rotational kinetic energy, and gravitational potential energy. I also conducted regression experiments involving idle structures, missed projectile launches, and direct impacts using all three numerical integrators.

These experiments revealed that although individual elastic collision impulses could conserve kinetic energy, positional collision corrections could introduce additional gravitational potential energy. Repeated contact corrections could therefore contribute to artificial mechanical energy growth.

I improved normal gameplay stability by revising low-speed restitution handling and combining nearly resting contact points into a midpoint contact. Although these changes significantly improved the simulation, conservative multi-contact energy drift remains a documented limitation. This experience taught me that individually correct numerical components do not necessarily produce a globally accurate system when combined.

## 3. What Peer Review Changed

Peer review had a substantial influence on the final implementation, as documented in [REVIEW-RESPONSE.md](REVIEW-RESPONSE.md). Reviewers identified excessive conservative-mode energy growth, unexpected structural instability, and differences in stability between numerical integrators. In response, I expanded the energy diagnostics, implemented additional regression experiments, revised resting-contact resolution, and selected Euler-Cromer as the default gameplay integrator. These improvements reduced maximum idle displacement by approximately 91.8% and final energy drift by approximately 95% in the tested Euler-Cromer gameplay configuration. Additionally, a peer reviewer independently reproduced all seven fundamental physics validation tests. I particularly appreciated that peer review provided both confirmation of the aspects that worked and constructive criticism of those that did not.

## 4. What I Would Do With Another Month

With another month, my primary objective would be to implement a more sophisticated persistent-contact solver. I would investigate iterative constraint-based collision resolution, improved contact manifolds, and alternative positional correction methods to reduce artificial energy growth.

I would also expand the automated testing framework to evaluate larger structures, longer simulation durations, and a wider range of physical parameters. Rather than simply adding features, I would establish quantitative stability targets and evaluate each architectural change against the existing regression results.

From a gameplay perspective, I would introduce additional levels, more diverse structural components, and a progression system that challenges users to apply different physical concepts. I believe the project has considerable potential beyond the scope of this course, and I intend to continue developing it.

## 5. Week 1 to Now

At the beginning of the semester, validating a falling object's motion against the analytical expression

$$
y = \frac{1}{2}gt^2
$$

seemed relatively straightforward. I understood the underlying physics, but I did not fully appreciate the challenges associated with representing continuous physical systems through discrete computational steps.

Throughout the semester, I developed a greater appreciation for numerical integration, convergence, conservation laws, and the relationship between mathematical models and their computational implementations.

Perhaps the most interesting realization was that a more sophisticated numerical integrator is not necessarily the best choice for every physical system. Velocity Verlet performed exceptionally well in smooth analytical experiments, while Euler-Cromer demonstrated better stability in my tested rigid-body gameplay configurations.

I now understand that numerical physics requires more than correctly implementing equations. It requires establishing measurable expectations, designing controlled experiments, investigating discrepancies, and understanding the limitations of the computational model.

## 6. Final Thoughts

This course was one of the more rewarding academic experiences I have had because it allowed me to apply physics in a manner that extended beyond traditional analytical problem-solving. Rather than simply solving a problem and obtaining an answer, I was responsible for developing a system, determining whether its behavior was physically reasonable, and supporting those conclusions through quantitative evidence.

I particularly appreciated the freedom associated with the final project. Being able to develop something that genuinely interested me made the considerable time spent debugging, testing, and refining the simulation worthwhile.

As someone studying both electrical engineering and physics, I believe the computational skills and scientific reasoning developed throughout this course will remain valuable well beyond this semester. I am proud of what I accomplished and look forward to applying these concepts to increasingly complex physical systems.

**As always, GO VOLS!!! 🍊🍊🍊**