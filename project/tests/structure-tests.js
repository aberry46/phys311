import assert from 'node:assert/strict';
import {
    objectsOverlap,
    findOverlaps
} from '../structure.js';
import { World } from '../engine/world.js';

import {
    createObject,
    createDefaultStructure,
    createPreset,
    cloneStructure,
    instantiateStructure,
    momentOfInertia,
    constrainObject,
    containsPoint,
    validateStructure
} from '../structure.js';

let passed = 0;

function test(name, callback) {

    callback();

    passed++;

    console.log(`PASS | ${name}`);

}

console.log('\nPHYS 311 | STRUCTURE VALIDATION');

console.log('================================');

// ==========================================
// DEFAULT STRUCTURE
// ==========================================

test('Original structure contains five objects', () => {

    const objects = createDefaultStructure();

    assert.equal(objects.length, 5);

    assert.equal(

        objects.filter(
            object => object.isTarget
        ).length,

        2

    );

});

// ==========================================
// PRESETS
// ==========================================

for (const name of [

    'default',
    'tower',
    'dominoes',
    'mass-comparison',
    'pyramid',
    'empty'

]) {

    test(`Valid preset: ${name}`, () => {

        const objects = createPreset(name);

        const validation =
            validateStructure(objects);

        assert.equal(

            validation.valid,

            true,

            validation.errors.join('\n')

        );

    });

}

// ==========================================
// CONFIGURATION INDEPENDENCE
// ==========================================

test('Configuration copies are independent', () => {

    const original = createDefaultStructure();

    const copy = cloneStructure(original);

    copy[0].mass = 10;

    assert.equal(original[0].mass, 3);

});

test('Live physics bodies do not modify configuration', () => {

    const objects = createDefaultStructure();

    const world = new World();

    instantiateStructure(world, objects);

    world.bodies[0].pos.x = 9;

    world.bodies[0].angle = 1.5;

    assert.equal(objects[0].x, 3);

    assert.equal(objects[0].angle, 0);

});

// ==========================================
// RESET REPEATABILITY
// ==========================================

test('Structure reconstruction restores initial state', () => {

    const objects = createDefaultStructure();

    const worldA = new World();

    instantiateStructure(worldA, objects);

    worldA.bodies[0].pos.x += 4;

    worldA.bodies[0].vel.x = 10;

    const worldB = new World();

    instantiateStructure(worldB, objects);

    assert.equal(worldB.bodies[0].pos.x, 3);

    assert.equal(worldB.bodies[0].vel.x, 0);

});

// ==========================================
// MASS AND INERTIA
// ==========================================

test('Rectangle moment of inertia', () => {

    const object = createObject('column');

    const expected =

        3 / 12 * (0.8 ** 2 + 2 ** 2);

    assert.ok(

        Math.abs(

            momentOfInertia(object) -
            expected

        ) < 1e-12

    );

});

test('Engine inertia matches configured inertia', () => {

    const object = createObject('beam', {

        mass: 5,

        width: 3,

        height: 0.6

    });

    const world = new World();

    instantiateStructure(world, [object]);

    assert.ok(

        Math.abs(

            world.bodies[0].inertia -

            momentOfInertia(object)

        ) < 1e-12

    );

});

// ==========================================
// SELECTION
// ==========================================

test('Rotated rectangle selection', () => {

    const object = createObject('column', {

        x: 0,

        y: 0,

        angle: Math.PI / 2

    });

    assert.equal(

        containsPoint(object, 0.9, 0),

        true

    );

    assert.equal(

        containsPoint(object, 0, 0.9),

        false

    );

});

// ==========================================
// BUILD AREA
// ==========================================

test('Objects cannot extend below the ground', () => {

    const object = createObject('block', {

        y: -20

    });

    constrainObject(object);

    assert.equal(object.y, -4);

});

test('Negative mass is rejected', () => {

    const object = createObject('block', {

        mass: -1

    });

    assert.equal(

        validateStructure([object]).valid,

        false

    );

});

// ==========================================
// OVERLAP VALIDATION
// ==========================================

test('Touching rectangles are allowed', () => {
    const a = createObject('block', { x: 0, y: 0 });
    const b = createObject('block', { x: 1, y: 0 });

    assert.equal(objectsOverlap(a, b), false);
});

test('Overlapping rectangles are rejected', () => {
    const a = createObject('block', { x: 0, y: 0 });
    const b = createObject('block', { x: 0.5, y: 0 });

    assert.equal(objectsOverlap(a, b), true);
});

test('Rotated rectangle overlap detected', () => {
    const a = createObject('column', {
        x: 0,
        y: 0,
        angle: Math.PI / 4
    });

    const b = createObject('block', {
        x: 0.3,
        y: 0.3
    });

    assert.equal(objectsOverlap(a, b), true);
});

test('Separated rotated rectangles allowed', () => {
    const a = createObject('column', {
        x: 0,
        y: 0,
        angle: Math.PI / 4
    });

    const b = createObject('block', {
        x: 3,
        y: 0
    });

    assert.equal(objectsOverlap(a, b), false);
});

test('Overlapping circles detected', () => {
    const a = createObject('sphere', {
        x: 0, y: 0, radius: 0.5
    });

    const b = createObject('sphere', {
        x: 0.8, y: 0, radius: 0.5
    });

    assert.equal(objectsOverlap(a, b), true);
});

test('Touching circles allowed', () => {
    const a = createObject('sphere', {
        x: 0, y: 0, radius: 0.5
    });

    const b = createObject('sphere', {
        x: 1, y: 0, radius: 0.5
    });

    assert.equal(objectsOverlap(a, b), false);
});

test('Circle-rectangle overlap detected', () => {
    const a = createObject('block', {
        x: 0, y: 0
    });

    const b = createObject('sphere', {
        x: 0.7, y: 0, radius: 0.4
    });

    assert.equal(objectsOverlap(a, b), true);
});

test('Impact sensors are non-solid', () => {
    const a = createObject('block', {
        x: 0, y: 0
    });

    const b = createObject('target', {
        x: 0, y: 0
    });

    assert.equal(objectsOverlap(a, b), false);
});

// Validate all predefined structures.

for (const name of [
    'default',
    'tower',
    'dominoes',
    'mass-comparison',
    'pyramid',
    'empty'
]) {
    test(`Preset has no solid overlaps: ${name}`, () => {
        assert.equal(
            findOverlaps(createPreset(name)).length,
            0
        );
    });
}

console.log('\n================================');
console.log(`${passed} structure checks passed.`);
console.log('================================\n');