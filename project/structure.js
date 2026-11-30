import { Body } from './engine/body.js';

// ==========================================
// PHYS 311 | STRUCTURE CONFIGURATION
// ==========================================

export const GROUND_Y = -4.5;

export const MAX_STRUCTURE_BODIES = 30;

export const STRUCTURE_LIMITS = {

    xMin: -5,
    xMax: 10,

    yMin: GROUND_Y,
    yMax: 6

};

let nextObjectId = 1;

// ==========================================
// OBJECT DEFINITIONS
// ==========================================

export function createObject(type, properties = {}) {

    const templates = {

        column: {

            shape: 'rectangle',

            width: 0.8,
            height: 2.0,

            mass: 3,

            color: '#58595b'

        },

        beam: {

            shape: 'rectangle',

            width: 3.2,
            height: 0.5,

            mass: 3,

            color: '#58595b'

        },

        block: {

            shape: 'rectangle',

            width: 1,
            height: 1,

            mass: 2,

            color: '#58595b'

        },

        sphere: {

            shape: 'circle',

            radius: 0.4,

            mass: 1,

            color: '#58595b'

        },

        target: {

            shape: 'circle',

            radius: 0.35,

            mass: 1,

            color: '#ff8200',

            isStatic: true,
            isTarget: true

        }

    };

    const template = templates[type];

    if (!template) {

        throw new Error(
            `Unknown structure object: ${type}`
        );

    }

    const object = {

        type,

        x: 2,
        y: 0,

        angle: 0,

        isStatic: false,
        isTarget: false,

        ...template,

        ...properties,

        id: nextObjectId++

    };

    // Calculate the default vertical position
    // using the final dimensions and orientation.

    if (properties.y === undefined) {

        const { halfY } = objectExtents(object);

        object.y = GROUND_Y + halfY;

    }

    return object;

}

// ==========================================
// DEFAULT STRUCTURE
// ==========================================

export function createDefaultStructure() {

    return [

        createObject('column', {

            x: 3,
            y: GROUND_Y + 1

        }),

        createObject('column', {

            x: 5,
            y: GROUND_Y + 1

        }),

        createObject('beam', {

            x: 4,
            y: GROUND_Y + 2.25

        }),

        createObject('target', {

            x: 4,
            y: GROUND_Y + 0.35

        }),

        createObject('target', {

            x: 7,
            y: GROUND_Y + 0.35

        })

    ];

}

// ==========================================
// EXPERIMENT PRESETS
// ==========================================

export function createPreset(name) {

    switch (name) {

        case 'default':

            return createDefaultStructure();

        case 'tower': {

            const objects = [];

            for (let i = 0; i < 5; i++) {

                objects.push(

                    createObject('block', {

                        x: 4,

                        y: GROUND_Y + 0.5 + i,

                        width: 1.5,
                        height: 1,

                        mass: 2

                    })

                );

            }

            objects.push(

                createObject('target', {

                    x: 7,

                    y: GROUND_Y + 0.35

                })

            );

            return objects;

        }

        case 'dominoes': {

            const objects = [];

            for (let i = 0; i < 6; i++) {

                objects.push(

                    createObject('column', {

                        x: 1.5 + i * 1.1,

                        y: GROUND_Y + 1,

                        width: 0.35,
                        height: 2,

                        mass: 1.5

                    })

                );

            }

            objects.push(

                createObject('target', {

                    x: 8.5,

                    y: GROUND_Y + 0.35

                })

            );

            return objects;

        }

        case 'mass-comparison':

            return [

                createObject('block', {

                    x: 2.5,

                    y: GROUND_Y + 0.5,

                    mass: 1

                }),

                createObject('block', {

                    x: 5,

                    y: GROUND_Y + 0.5,

                    mass: 5

                }),

                createObject('target', {

                    x: 7,

                    y: GROUND_Y + 0.35

                })

            ];

        case 'pyramid': {

            const objects = [];

            for (let row = 0; row < 3; row++) {

                const count = 3 - row;

                for (let i = 0; i < count; i++) {

                    objects.push(

                        createObject('block', {

                            x: 4 + (
                                i - (count - 1) / 2
                            ),

                            y: GROUND_Y + 0.5 + row,

                            width: 1,
                            height: 1,

                            mass: 2

                        })

                    );

                }

            }

            objects.push(

                createObject('target', {

                    x: 7,

                    y: GROUND_Y + 0.35

                })

            );

            return objects;

        }

        case 'empty':

            return [];

        default:

            return createDefaultStructure();

    }

}

// ==========================================
// MASS PROPERTIES
// ==========================================

export function momentOfInertia(object) {

    if (object.shape === 'rectangle') {

        return object.mass / 12 *

            (
                object.width ** 2 +
                object.height ** 2
            );

    }

    return 0.5 *

        object.mass *

        object.radius ** 2;

}

// ==========================================
// OBJECT BOUNDING EXTENTS
// ==========================================

export function objectExtents(object) {

    if (object.shape === 'circle') {

        return {

            halfX: object.radius,

            halfY: object.radius

        };

    }

    const c = Math.abs(
        Math.cos(object.angle)
    );

    const s = Math.abs(
        Math.sin(object.angle)
    );

    return {

        halfX:

            c * object.width / 2 +

            s * object.height / 2,

        halfY:

            s * object.width / 2 +

            c * object.height / 2

    };

}

// ==========================================
// POSITION CONSTRAINTS
// ==========================================

export function constrainObject(object) {

    const { halfX, halfY } =
        objectExtents(object);

    object.x = Math.max(

        STRUCTURE_LIMITS.xMin + halfX,

        Math.min(

            STRUCTURE_LIMITS.xMax - halfX,

            object.x

        )

    );

    object.y = Math.max(

        STRUCTURE_LIMITS.yMin + halfY,

        Math.min(

            STRUCTURE_LIMITS.yMax - halfY,

            object.y

        )

    );

    return object;

}

// ==========================================
// GRID SNAPPING
// ==========================================

export function snapObject(object, spacing = 0.25) {

    object.x =

        Math.round(
            object.x / spacing
        ) * spacing;

    // Snap the lower extent vertically,
    // allowing objects to rest on the ground.

    const { halfY } = objectExtents(object);

    const bottom = object.y - halfY;

    object.y = GROUND_Y +

        Math.round(
            (bottom - GROUND_Y) / spacing
        ) * spacing +

        halfY;

    return constrainObject(object);

}

// ==========================================
// POINT SELECTION
// ==========================================

export function containsPoint(object, x, y) {

    const dx = x - object.x;

    const dy = y - object.y;

    if (object.shape === 'circle') {

        return dx ** 2 + dy ** 2 <=
            object.radius ** 2;

    }

    // Transform the selection point
    // into the rectangle's local frame.

    const c = Math.cos(object.angle);

    const s = Math.sin(object.angle);

    const localX = c * dx + s * dy;

    const localY = -s * dx + c * dy;

    return (

        Math.abs(localX) <= object.width / 2 &&

        Math.abs(localY) <= object.height / 2

    );

}

// ==========================================
// STRUCTURE VALIDATION
// ==========================================

export function validateStructure(objects) {

    const errors = [];

    if (objects.length > MAX_STRUCTURE_BODIES) {

        errors.push(

            `Maximum structure size is ` +
            `${MAX_STRUCTURE_BODIES} objects.`

        );

    }

    for (const object of objects) {

        const label =
            `${object.type} #${object.id}`;

        if (

            ![
                object.x,
                object.y,
                object.mass,
                object.angle
            ].every(Number.isFinite)

        ) {

            errors.push(
                `${label}: Invalid numeric property.`
            );

            continue;

        }

        if (object.mass <= 0) {

            errors.push(
                `${label}: Mass must be positive.`
            );

        }

        if (object.shape === 'rectangle') {

            if (

                !Number.isFinite(object.width) ||

                !Number.isFinite(object.height) ||

                object.width <= 0 ||

                object.height <= 0

            ) {

                errors.push(
                    `${label}: Invalid dimensions.`
                );

                continue;

            }

        } else if (object.shape === 'circle') {

            if (

                !Number.isFinite(object.radius) ||

                object.radius <= 0

            ) {

                errors.push(
                    `${label}: Invalid radius.`
                );

                continue;

            }

        } else {

            errors.push(
                `${label}: Unsupported shape.`
            );

            continue;

        }

        const { halfX, halfY } =
            objectExtents(object);

        const tolerance = 1e-8;

        if (

            object.x - halfX <
                STRUCTURE_LIMITS.xMin - tolerance ||

            object.x + halfX >
                STRUCTURE_LIMITS.xMax + tolerance ||

            object.y - halfY <
                STRUCTURE_LIMITS.yMin - tolerance ||

            object.y + halfY >
                STRUCTURE_LIMITS.yMax + tolerance

        ) {

            errors.push(
                `${label}: Outside the build area.`
            );

        }

    }

    return {

        valid: errors.length === 0,

        errors

    };

}

// ==========================================
// INDEPENDENT CONFIGURATION COPY
// ==========================================

export function cloneStructure(objects) {

    return objects.map(
        object => ({ ...object })
    );

}

// ==========================================
// DUPLICATE OBJECT
// ==========================================

export function duplicateObject(object) {

    const copy = {

        ...object,

        id: nextObjectId++,

        x: object.x + 0.5,

        y: object.y + 0.5

    };

    return constrainObject(copy);

}

// ==========================================
// INITIALIZE LIVE PHYSICS BODIES
// ==========================================

export function instantiateStructure(world, objects) {

    const validation = validateStructure(objects);

    if (!validation.valid) {

        throw new Error(
            validation.errors.join('\n')
        );

    }

    for (const object of objects) {

        const body = new Body({

            shape: object.shape,

            x: object.x,
            y: object.y,

            vx: 0,
            vy: 0,

            angle: object.angle,

            omega: 0,

            m: object.mass,

            width: object.width ?? 1,

            height: object.height ?? 1,

            radius: object.radius ?? 0.2,

            isStatic: object.isStatic,

            isTarget: object.isTarget,

            color: object.color

        });

        // Link live objects to their original
        // experimental configuration.

        body.structureId = object.id;

        body.objectType = object.type;

        world.add(body);

    }

    return world;

}

// ==========================================
// STRUCTURE OVERLAP DETECTION
// ==========================================

const OVERLAP_TOLERANCE = 1e-6;

function rectangleAxes(object) {

    const c = Math.cos(object.angle);
    const s = Math.sin(object.angle);

    return [
        { x: c, y: s },
        { x: -s, y: c }
    ];

}

function rectangleProjection(object, axis) {

    const [u, v] = rectangleAxes(object);

    const center =
        object.x * axis.x +
        object.y * axis.y;

    const extent =
        object.width / 2 *
        Math.abs(u.x * axis.x + u.y * axis.y)
        +
        object.height / 2 *
        Math.abs(v.x * axis.x + v.y * axis.y);

    return {
        min: center - extent,
        max: center + extent
    };

}

export function objectsOverlap(a, b) {

    // Sensors are intentionally non-solid.
    if (a.isTarget || b.isTarget) {
        return false;
    }

    // Circle-circle

    if (
        a.shape === 'circle' &&
        b.shape === 'circle'
    ) {

        const distance = Math.hypot(
            a.x - b.x,
            a.y - b.y
        );

        return distance <
            a.radius + b.radius -
            OVERLAP_TOLERANCE;

    }

    // Rectangle-rectangle: separating axis theorem

    if (
        a.shape === 'rectangle' &&
        b.shape === 'rectangle'
    ) {

        const axes = [
            ...rectangleAxes(a),
            ...rectangleAxes(b)
        ];

        for (const axis of axes) {

            const pA =
                rectangleProjection(a, axis);

            const pB =
                rectangleProjection(b, axis);

            const overlap =
                Math.min(pA.max, pB.max) -
                Math.max(pA.min, pB.min);

            if (overlap <= OVERLAP_TOLERANCE) {
                return false;
            }

        }

        return true;

    }

    // Circle-rectangle

    const circle =
        a.shape === 'circle' ? a : b;

    const rect =
        a.shape === 'rectangle' ? a : b;

    const dx = circle.x - rect.x;
    const dy = circle.y - rect.y;

    const c = Math.cos(rect.angle);
    const s = Math.sin(rect.angle);

    const localX = c * dx + s * dy;
    const localY = -s * dx + c * dy;

    const closestX = Math.max(
        -rect.width / 2,
        Math.min(rect.width / 2, localX)
    );

    const closestY = Math.max(
        -rect.height / 2,
        Math.min(rect.height / 2, localY)
    );

    const distance = Math.hypot(
        localX - closestX,
        localY - closestY
    );

    return distance <
        circle.radius - OVERLAP_TOLERANCE;

}

export function findOverlaps(objects) {

    const overlaps = [];

    for (let i = 0; i < objects.length; i++) {

        for (
            let j = i + 1;
            j < objects.length;
            j++
        ) {

            if (
                objectsOverlap(
                    objects[i],
                    objects[j]
                )
            ) {

                overlaps.push([
                    objects[i],
                    objects[j]
                ]);

            }

        }

    }

    return overlaps;

}