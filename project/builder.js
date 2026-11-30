import {
    createObject,
    createPreset,
    cloneStructure,
    duplicateObject,
    constrainObject,
    snapObject,
    containsPoint,
    momentOfInertia,
    validateStructure,
    findOverlaps,
    MAX_STRUCTURE_BODIES
} from './structure.js';

import { eventToWorld } from './input.js';

// ==========================================
// PHYS 311 | INTERACTIVE STRUCTURE BUILDER
// ==========================================

export class StructureBuilder {

    constructor({
        canvas,
        renderer,
        onPreview,
        onRun
    }) {

        this.canvas = canvas;
        this.renderer = renderer;

        this.onPreview = onPreview;
        this.onRun = onRun;

        this.objects = [];

        this.active = false;
        this.selectedId = null;

        this.snapEnabled = true;
        this.gridSpacing = 0.25;

        this.drag = null;

        this.createInterface();
        this.registerEvents();

    }

    // ======================================
    // USER INTERFACE
    // ======================================

    createInterface() {

        this.sidebar =
            document.querySelector('.control-panel');

        this.originalControls =
            this.sidebar.querySelector('.controls');

        this.panel =
            document.createElement('div');

        this.panel.className = 'builder-panel';
        this.panel.hidden = true;

        this.panel.innerHTML = `

            <div class="builder-mode-label">
                BUILD MODE | PHYSICS PAUSED
            </div>

            <div class="control-group">

                <label for="structure-preset">
                    Structure Preset
                </label>

                <select id="structure-preset">

                    <option value="custom">
                        Custom Structure
                    </option>

                    <option value="default">
                        Structural Collapse
                    </option>

                    <option value="tower">
                        Stacked Tower
                    </option>

                    <option value="dominoes">
                        Domino Chain
                    </option>

                    <option value="mass-comparison">
                        Mass Comparison
                    </option>

                    <option value="pyramid">
                        Pyramid
                    </option>

                    <option value="empty">
                        Empty Arena
                    </option>

                </select>

            </div>

            <div class="section-divider"></div>

            <h3>Object Library</h3>

            <div class="object-library">

                <button data-object="column">

                    <span class="object-symbol column"></span>

                    Column

                </button>

                <button data-object="beam">

                    <span class="object-symbol beam"></span>

                    Beam

                </button>

                <button data-object="block">

                    <span class="object-symbol block"></span>

                    Block

                </button>

                <button data-object="sphere">

                    <span class="object-symbol sphere"></span>

                    Sphere

                </button>

                <button data-object="target">

                    <span class="object-symbol target"></span>

                    Target

                </button>

            </div>

            <label class="toggle-row">

                <input id="builder-snap"
                       type="checkbox"
                       checked>

                Snap to 0.25 m grid

            </label>

            <div class="section-divider"></div>

            <h3>Object Inspector</h3>

            <div id="object-inspector"></div>

            <div class="builder-actions">

                <button id="duplicate-object">
                    Duplicate
                </button>

                <button id="delete-object">
                    Delete
                </button>

            </div>

            <div class="section-divider"></div>

            <p id="builder-count"
               class="control-note"></p>

            <p id="builder-validation"
               role="status"></p>

            <button id="run-experiment"
                    class="button-primary">

                Run Experiment

            </button>

        `;

        this.sidebar.appendChild(this.panel);

        this.inspector =
            this.panel.querySelector(
                '#object-inspector'
            );

        this.validation =
            this.panel.querySelector(
                '#builder-validation'
            );

        this.count =
            this.panel.querySelector(
                '#builder-count'
            );

        this.runButton =
            this.panel.querySelector(
                '#run-experiment'
            );

        this.preset =
            this.panel.querySelector(
                '#structure-preset'
            );

    }

    // ======================================
    // MODE MANAGEMENT
    // ======================================

    enter(configuration) {

        this.objects =
            cloneStructure(configuration);

        this.active = true;

        this.selectedId = null;

        this.originalControls.hidden = true;

        this.panel.hidden = false;

        this.preset.value = 'custom';

        this.renderer.buildMode = true;

        this.refresh();

    }

    exit() {

        this.cancelDrag();

        this.active = false;

        this.selectedId = null;

        this.panel.hidden = true;

        this.originalControls.hidden = false;

        this.renderer.buildMode = false;

        this.renderer.selectedObjectId = null;

    }

    get selected() {

        return this.objects.find(
            object => object.id === this.selectedId
        );

    }

    // ======================================
    // CONFIGURATION VALIDATION
    // ======================================

    checkConfiguration() {

        const result =
            validateStructure(this.objects);

        const overlaps =
            findOverlaps(this.objects);

        const errors = [...result.errors];

        for (const [a, b] of overlaps) {

            errors.push(
                `${a.type} #${a.id} overlaps ` +
                `${b.type} #${b.id}.`
            );

        }

        return {
            valid: errors.length === 0,
            errors
        };

    }

    // ======================================
    // UPDATE DISPLAY
    // ======================================

    refresh(rebuildInspector = true) {

        this.renderer.selectedObjectId =
            this.selectedId;

        if (rebuildInspector) {
            this.renderInspector();
        }

        this.updateValidation();

        this.onPreview(this.objects);

    }

    updateValidation() {

        const result =
            this.checkConfiguration();

        this.count.textContent =
            `${this.objects.length} / ` +
            `${MAX_STRUCTURE_BODIES} objects`;

        this.validation.textContent =
            result.valid
                ? 'Configuration valid.'
                : result.errors.join(' ');

        this.validation.dataset.valid =
            String(result.valid);

        this.runButton.disabled =
            !result.valid;

        this.panel.querySelector(
            '#delete-object'
        ).disabled = !this.selected;

        this.panel.querySelector(
            '#duplicate-object'
        ).disabled =
            !this.selected ||
            this.objects.length >=
                MAX_STRUCTURE_BODIES;

        for (
            const button of
            this.panel.querySelectorAll(
                '[data-object]'
            )
        ) {

            button.disabled =
                this.objects.length >=
                    MAX_STRUCTURE_BODIES;

        }

    }

    // ======================================
    // ADD OBJECT
    // ======================================

    add(type) {

        if (
            this.objects.length >=
            MAX_STRUCTURE_BODIES
        ) return;

        const object = createObject(type);

        // Search for a free placement location.

        let placed = false;

        for (
            let y = -4.5;
            y <= 5 && !placed;
            y += 0.5
        ) {

            for (
                let x = -4;
                x <= 9 && !placed;
                x += 0.5
            ) {

                object.x = x;
                object.y = y;

                constrainObject(object);

                if (this.snapEnabled) {

                    snapObject(
                        object,
                        this.gridSpacing
                    );

                }

                const blocked =
                    this.objects.some(other =>
                        findOverlaps(
                            [object, other]
                        ).length > 0
                    );

                if (!blocked) {
                    placed = true;
                }

            }

        }

        if (!placed) {

            this.validation.textContent =
                'No free placement location found.';

            return;

        }

        this.objects.push(object);

        this.selectedId = object.id;

        this.preset.value = 'custom';

        this.refresh();

    }

    // ======================================
    // DELETE AND DUPLICATE
    // ======================================

    removeSelected() {

        this.objects =
            this.objects.filter(
                object =>
                    object.id !== this.selectedId
            );

        this.selectedId = null;

        this.preset.value = 'custom';

        this.refresh();

    }

    duplicateSelected() {

        if (
            !this.selected ||
            this.objects.length >=
                MAX_STRUCTURE_BODIES
        ) return;

        const copy =
            duplicateObject(this.selected);

        this.objects.push(copy);

        this.selectedId = copy.id;

        this.preset.value = 'custom';

        this.refresh();

    }

    // ======================================
    // OBJECT INSPECTOR
    // ======================================

    renderInspector() {

        const object = this.selected;

        if (!object) {

            this.inspector.innerHTML = `

                <p class="control-note">

                    Select an object in the arena
                    or add one from the library.

                </p>

            `;

            return;

        }

        const field = (
            label,
            property,
            value,
            min,
            max,
            step
        ) => `

            <label class="inspector-field">

                <span>${label}</span>

                <input
                    type="number"
                    data-property="${property}"
                    value="${value}"
                    min="${min}"
                    max="${max}"
                    step="${step}">

            </label>

        `;

        let html = `

            <div class="selected-object-name">

                ${object.type.toUpperCase()}
                #${object.id}

            </div>

        `;

        if (!object.isTarget) {

            html += field(
                'Mass (kg)',
                'mass',
                object.mass,
                0.25,
                20,
                0.25
            );

        }

        if (object.shape === 'rectangle') {

            html += field(
                'Width (m)',
                'width',
                object.width,
                0.25,
                4,
                0.05
            );

            html += field(
                'Height (m)',
                'height',
                object.height,
                0.25,
                4,
                0.05
            );

            html += field(
                'Rotation (deg)',
                'angle',
                (
                    object.angle * 180 / Math.PI
                ).toFixed(1),
                -180,
                180,
                5
            );

        } else {

            html += field(
                'Radius (m)',
                'radius',
                object.radius,
                0.15,
                1.5,
                0.05
            );

        }

        html += field(
            'Position X (m)',
            'x',
            object.x.toFixed(3),
            -5,
            10,
            0.05
        );

        html += field(
            'Position Y (m)',
            'y',
            object.y.toFixed(3),
            -4.5,
            6,
            0.05
        );

        if (!object.isTarget) {

            html += `

                <div class="inertia-readout">

                    <span>Moment of inertia</span>

                    <strong id="object-inertia">

                        ${momentOfInertia(object)
                            .toFixed(4)} kg·m²

                    </strong>

                </div>

            `;

        } else {

            html += `

                <p class="control-note">

                    Static, non-solid impact sensor.

                </p>

            `;

        }

        this.inspector.innerHTML = html;

        for (
            const input of
            this.inspector.querySelectorAll(
                '[data-property]'
            )
        ) {

            input.addEventListener(
                'change',
                () => this.updateProperty(input)
            );

        }

    }

    updateProperty(input) {

        const object = this.selected;

        if (!object) return;

        const property =
            input.dataset.property;

        let value = input.valueAsNumber;

        if (!Number.isFinite(value)) {

            this.renderInspector();

            return;

        }

        value = Math.max(
            Number(input.min),
            Math.min(Number(input.max), value)
        );

        if (property === 'angle') {

            value *= Math.PI / 180;

        }

        object[property] = value;

        constrainObject(object);

        this.preset.value = 'custom';

        this.refresh();

    }

    // ======================================
    // CANVAS SELECTION AND DRAGGING
    // ======================================

    pointerDown(event) {

        if (
            !this.active ||
            !this.renderer.camera ||
            this.drag
        ) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        const point = eventToWorld(
            event,
            this.canvas,
            this.renderer.camera
        );

        const object = [...this.objects]
            .reverse()
            .find(item =>
                containsPoint(
                    item,
                    point.x,
                    point.y
                )
            );

        if (!object) {

            this.selectedId = null;

            this.refresh();

            return;

        }

        this.selectedId = object.id;

        this.drag = {

            pointerId: event.pointerId,

            offsetX: point.x - object.x,

            offsetY: point.y - object.y

        };

        this.canvas.setPointerCapture(
            event.pointerId
        );

        this.refresh();

    }

    pointerMove(event) {

        if (!this.active) return;

        event.stopImmediatePropagation();

        if (
            !this.drag ||
            event.pointerId !==
                this.drag.pointerId
        ) return;

        const object = this.selected;

        if (!object) return;

        const point = eventToWorld(
            event,
            this.canvas,
            this.renderer.camera
        );

        object.x =
            point.x - this.drag.offsetX;

        object.y =
            point.y - this.drag.offsetY;

        if (this.snapEnabled) {

            snapObject(
                object,
                this.gridSpacing
            );

        } else {

            constrainObject(object);

        }

        this.preset.value = 'custom';

        this.refresh(false);

    }

    pointerUp(event) {

        if (!this.active) return;

        event.stopImmediatePropagation();

        if (
            !this.drag ||
            event.pointerId !==
                this.drag.pointerId
        ) return;

        this.cancelDrag();

        this.refresh();

    }

    cancelDrag() {

        if (!this.drag) return;

        const id = this.drag.pointerId;

        this.drag = null;

        if (this.canvas.hasPointerCapture(id)) {

            this.canvas.releasePointerCapture(id);

        }

    }

    // ======================================
    // START SIMULATION
    // ======================================

    run() {

        if (
            !this.checkConfiguration().valid
        ) return;

        const configuration =
            cloneStructure(this.objects);

        this.exit();

        this.onRun(configuration);

    }

    // ======================================
    // REGISTER EVENTS
    // ======================================

    registerEvents() {

        for (
            const button of
            this.panel.querySelectorAll(
                '[data-object]'
            )
        ) {

            button.addEventListener(
                'click',
                () => this.add(
                    button.dataset.object
                )
            );

        }

        this.preset.addEventListener(
            'change',
            () => {

                if (
                    this.preset.value === 'custom'
                ) return;

                this.objects =
                    createPreset(this.preset.value);

                this.selectedId = null;

                this.refresh();

            }
        );

        this.panel.querySelector(
            '#builder-snap'
        ).addEventListener(
            'change',
            event => {

                this.snapEnabled =
                    event.target.checked;

            }
        );

        this.panel.querySelector(
            '#delete-object'
        ).addEventListener(
            'click',
            () => this.removeSelected()
        );

        this.panel.querySelector(
            '#duplicate-object'
        ).addEventListener(
            'click',
            () => this.duplicateSelected()
        );

        this.runButton.addEventListener(
            'click',
            () => this.run()
        );

        // Capture-phase listeners prevent normal
        // gameplay interactions during construction.

        this.canvas.addEventListener(
            'pointerdown',
            event => this.pointerDown(event),
            true
        );

        this.canvas.addEventListener(
            'pointermove',
            event => this.pointerMove(event),
            true
        );

        this.canvas.addEventListener(
            'pointerup',
            event => this.pointerUp(event),
            true
        );

        this.canvas.addEventListener(
            'pointercancel',
            event => this.pointerUp(event),
            true
        );

        window.addEventListener(

            'keydown',

            event => {

                if (!this.active) return;

                const tag =
                    event.target?.tagName;

                if (
                    ['INPUT', 'SELECT',
                     'TEXTAREA', 'BUTTON', 'A']
                        .includes(tag) ||
                    event.ctrlKey ||
                    event.altKey ||
                    event.metaKey ||
                    event.key === 'Tab'
                ) return;

                event.stopImmediatePropagation();

                if (event.key === 'Delete') {

                    event.preventDefault();

                    this.removeSelected();

                }

                if (event.key === 'Escape') {

                    this.cancelDrag();

                    this.selectedId = null;

                    this.refresh();

                }

                const object = this.selected;

                if (!object) return;

                const distance = this.snapEnabled
                    ? this.gridSpacing
                    : 0.05;

                switch (event.key) {

                    case 'ArrowLeft':
                        object.x -= distance;
                        break;

                    case 'ArrowRight':
                        object.x += distance;
                        break;

                    case 'ArrowUp':
                        object.y += distance;
                        break;

                    case 'ArrowDown':
                        object.y -= distance;
                        break;

                    case 'q':
                    case 'Q':
                        object.angle += Math.PI / 12;
                        break;

                    case 'e':
                    case 'E':
                        object.angle -= Math.PI / 12;
                        break;

                    default:
                        return;

                }

                event.preventDefault();

                object.angle = Math.atan2(
                    Math.sin(object.angle),
                    Math.cos(object.angle)
                );

                constrainObject(object);

                this.preset.value = 'custom';

                this.refresh();

            },

            true

        );

    }

}