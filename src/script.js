const canvas = document.querySelector('.hero-art');
const skyCanvas = document.querySelector('.sky-art');
const display = canvas.getContext('2d');
const width = 1280;
const height = 448;
const valleyWidth = 520;
const valleyHeight = 396;
const valleyLeft = (width - valleyWidth) / 2 - 90;
const valleyTop = height - valleyHeight;
const cabinOffset = -116;
const scale = 2;
const artwork = document.createElement('canvas');
artwork.width = canvas.width = width * scale;
artwork.height = canvas.height = height * scale;
const ctx = artwork.getContext('2d', { willReadFrequently: true });
ctx.scale(scale, scale);

const colours = {
    hills: ['#60718c', '#394e69', '#202e47'],
    snow: ['#a9b6cc', '#7b8da9', '#465b7a'],
    pine: ['#18292e', '#4a646a', '#8fa3b3'],
    wood: ['#2a252d', '#5d413b', '#8e6450'],
    highlight: '#fcf3d0',
    light: '#ffd48b',
    berry: '#b63e49',
    ditherSwatches: [
        '#1b2537',
        '#29394f',
        '#4e6079',
        '#6b7c96',
        '#94a4bd',
        '#bdc7d7',
        '#354a50',
        '#615350',
        '#765443',
        '#ac7c61',
        '#deb172',
    ],
};

let seed = 0;
function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
}

function fill(path, paint, opacity = 1) {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = paint;
    ctx.fill(path);
    ctx.globalAlpha = 1;
}

function stroke(path, paint, size, opacity = 1) {
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = paint;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);
    ctx.globalAlpha = 1;
}

function disc(x, y, radius, paint, opacity = 1) {
    const path = new Path2D();
    path.arc(x, y, radius, 0, Math.PI * 2);
    fill(path, paint, opacity);
}

function gradient(top, bottom, stops) {
    const wash = ctx.createLinearGradient(0, top, 0, bottom);
    stops.forEach(([offset, colour]) => wash.addColorStop(offset, colour));
    return wash;
}

function bloom(x, y, rx, ry, paint, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    wash.addColorStop(0, paint);
    wash.addColorStop(0.56, paint + '70');
    wash.addColorStop(1, paint + '00');
    disc(0, 0, 1, wash, opacity);
    ctx.restore();
}

function washShapes(paths, paints, opacity = 1) {
    paths.forEach((path, index) => fill(new Path2D(path), paints[index], opacity));
}

function pine(x, base, tall, wide, dark, green, snow, detail) {
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(wide, tall);
    const trunk = new Path2D('M-.029 .005 Q-.025 -.4 .004 -.91 Q.035 -.38 .048 .002 Q.015 .03 -.029 .005Z');
    fill(trunk, dark, 0.9);
    const count = Math.ceil(9 + detail * 13);

    for (let i = 0; i < count; i++) {
        const y = -0.96 + (i / count) * 0.84 + (random() - 0.5) * 0.034;
        for (const side of [-1, 1]) {
            const length = (0.035 + (i / count) ** 0.81 * 0.54) * (0.48 + random() * 0.85);
            const bend = y + 0.025 + random() * 0.033;
            const tip = bend + 0.025 + random() * 0.035;
            ctx.save();
            ctx.scale(side, 1);
            const branch = new Path2D();
            branch.moveTo(-0.045, y - 0.036);
            branch.bezierCurveTo(length * 0.23, y + 0.008, length * 0.71, bend, length, tip);
            branch.quadraticCurveTo(length * 0.81, tip + 0.012, length * 0.68, tip + 0.008);
            branch.lineTo(length * 0.79, tip + 0.028);
            branch.quadraticCurveTo(length * 0.44, tip + 0.026, length * 0.3, tip + 0.018);
            branch.quadraticCurveTo(length * 0.04, y + 0.082, -0.04, y + 0.032);
            branch.closePath();
            fill(branch, random() < 0.27 ? green : dark, 0.33 + random() * 0.61);
            if (detail) {
                const needles = new Path2D();
                needles.moveTo(0.01, y);
                needles.quadraticCurveTo(length * 0.47, y + 0.032, length * 0.93, tip);
                for (let j = 1; j < 5; j++) {
                    const at = j / 5;
                    needles.moveTo(length * at, y + (tip - y) * at);
                    needles.lineTo(length * (at + 0.13), y + (tip - y) * at + 0.016);
                }
                stroke(needles, green, 0.011, 0.47 + random() * 0.28);
                if (random() > 0.38) {
                    const drift = new Path2D();
                    drift.moveTo(length * 0.07, y + 0.003);
                    drift.quadraticCurveTo(length * 0.29, y - 0.012, length * 0.57, bend + 0.012);
                    drift.quadraticCurveTo(length * 0.81, tip - 0.015, length * 0.94, tip - 0.003);
                    drift.quadraticCurveTo(length * 0.81, tip + 0.009, length * 0.55, bend + 0.028);
                    drift.quadraticCurveTo(length * 0.3, bend + 0.02, length * 0.07, y + 0.003);
                    fill(drift, snow, 0.4 + random() * 0.58);
                }
            }
            ctx.restore();
        }
    }
    ctx.restore();
}

function mountain(ridge, foot, pigment, rock, opacity) {
    const edge = [];
    for (let i = 1; i < ridge.length; i++) {
        const [x0, y0] = ridge[i - 1];
        const [x1, y1] = ridge[i];
        const segments = Math.ceil((x1 - x0) / 3);
        for (let step = 0; step < segments; step++) {
            const t = step / segments;
            edge.push([
                x0 + (x1 - x0) * t,
                y0 + (y1 - y0) * t + (random() - 0.5) * 3 * Math.sin(t * Math.PI),
            ]);
        }
    }
    edge.push(ridge.at(-1));
    const outline = new Path2D(`M${edge.join('L')}V${foot}H${ridge[0][0]}Z`);
    const crest = Math.min(...ridge.map(([, y]) => y));
    const paper = colours.snow[0];
    fill(
        outline,
        gradient(crest, foot, [
            [0, paper],
            [0.48, pigment],
            [1, pigment + '00'],
        ]),
        opacity,
    );

    ctx.save();
    ctx.clip(outline);
    for (let i = 1; i < ridge.length - 1; i++) {
        const [x, y] = ridge[i];
        const [nextX, nextY] = ridge[i + 1];
        const rightFace = nextY > y;
        const drift = (rightFace ? 1 : -1) * (9 + random() * 28);
        const run = (foot - y) * 0.74;
        const face = new Path2D(
            `M${x},${y} L${nextX},${nextY} Q${nextX + drift * 0.2},${nextY + run * 0.32} ${x + drift * 1.75},${y + run} L${x + drift},${y + run * 0.69} ${x + drift * 0.48},${y + run * 0.46}Z`,
        );
        fill(
            face,
            gradient(y, y + run, [
                [0, rock],
                [0.3, rightFace ? rock : pigment],
                [1, pigment + '00'],
            ]),
            (rightFace ? 0.74 : 0.36) * opacity,
        );

        for (let stride = 0; stride < 5; stride++) {
            const startX = x + (nextX - x) * random();
            const startY = y + (nextY - y) * ((startX - x) / (nextX - x)) + random() * 19;
            const length = Math.min(foot - startY, 7 + random() * 31);
            const slope = drift * (0.24 + random() * 0.53);
            const line = new Path2D(
                `M${startX},${startY} l${slope * 0.32},${length * 0.41} ${slope * 0.48},${length * 0.36} ${slope * 0.2},${length * 0.23}`,
            );
            stroke(
                line,
                stride % 3 === 0 ? paper : rock,
                0.36 + random() * 1.6,
                opacity * (0.13 + random() * 0.28),
            );
        }
    }

    for (let i = 0; i < 118; i++) {
        bloom(
            random() * width - valleyLeft,
            crest + random() * (foot - crest),
            3 + random() * 22,
            2 + random() * 7,
            i % 3 ? pigment : paper,
            0.08 + random() * 0.19,
        );
    }
    ctx.restore();
}

function drawMountains() {
    const { hills } = colours;
    mountain(
        [
            [-300, 128],
            [-280, 109],
            [-262, 93],
            [-252, 98],
            [-236, 125],
            [-211, 105],
            [-195, 86],
            [-185, 89],
            [-168, 110],
            [-158, 120],
            [-135, 108],
            [-119, 112],
            [-95, 81],
            [-82, 86],
            [-55, 105],
            [-34, 98],
            [-8, 126],
            [19, 105],
            [42, 108],
            [74, 89],
            [102, 60],
            [115, 67],
            [136, 44],
            [145, 53],
            [157, 57],
            [174, 76],
            [187, 73],
            [216, 100],
            [243, 112],
            [293, 126],
            [340, 99],
            [356, 88],
            [381, 64],
            [391, 68],
            [407, 52],
            [419, 59],
            [448, 90],
            [469, 93],
            [495, 104],
            [528, 128],
            [542, 106],
            [560, 96],
            [578, 71],
            [589, 75],
            [606, 96],
            [630, 111],
            [678, 128],
            [698, 116],
            [715, 86],
            [731, 74],
            [742, 80],
            [764, 109],
            [791, 118],
            [823, 122],
            [843, 116],
            [866, 92],
            [883, 79],
            [896, 84],
            [918, 101],
            [945, 107],
            [967, 123],
            [1000, 131],
        ],
        164,
        hills[0],
        hills[1],
        0.65,
    );

    mountain(
        [
            [-300, 147],
            [-275, 134],
            [-253, 137],
            [-236, 143],
            [-214, 130],
            [-187, 119],
            [-172, 126],
            [-158, 143],
            [-138, 129],
            [-112, 119],
            [-92, 126],
            [-70, 104],
            [-49, 115],
            [-26, 127],
            [-8, 139],
            [27, 128],
            [49, 113],
            [65, 117],
            [84, 101],
            [107, 103],
            [132, 90],
            [150, 95],
            [169, 83],
            [181, 66],
            [197, 56],
            [211, 34],
            [222, 44],
            [231, 48],
            [241, 55],
            [253, 53],
            [269, 71],
            [280, 76],
            [297, 89],
            [312, 86],
            [336, 114],
            [367, 132],
            [396, 147],
            [528, 156],
            [560, 147],
            [597, 145],
            [620, 125],
            [639, 131],
            [678, 146],
            [703, 130],
            [723, 137],
            [754, 126],
            [784, 131],
            [823, 147],
            [859, 140],
            [881, 126],
            [900, 134],
            [921, 120],
            [949, 133],
            [1000, 150],
        ],
        171,
        hills[0],
        hills[2],
        0.93,
    );

    mountain(
        [
            [-300, 155],
            [-277, 147],
            [-261, 144],
            [-236, 147],
            [-211, 153],
            [-187, 142],
            [-174, 146],
            [-158, 136],
            [-134, 144],
            [-108, 134],
            [-82, 147],
            [-60, 141],
            [-35, 154],
            [-8, 160],
            [98, 156],
            [148, 143],
            [181, 136],
            [205, 123],
            [230, 129],
            [256, 113],
            [273, 109],
            [293, 93],
            [310, 97],
            [324, 81],
            [340, 77],
            [353, 61],
            [362, 72],
            [375, 79],
            [391, 92],
            [404, 98],
            [422, 115],
            [447, 110],
            [467, 127],
            [499, 129],
            [528, 143],
            [550, 133],
            [570, 123],
            [587, 131],
            [608, 126],
            [625, 141],
            [678, 142],
            [704, 154],
            [728, 146],
            [760, 152],
            [790, 138],
            [823, 142],
            [852, 144],
            [888, 136],
            [914, 141],
            [938, 149],
            [976, 142],
            [1000, 148],
        ],
        180,
        hills[1],
        hills[2],
        0.7,
    );

    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 35; i++) {
        bloom(
            random() * width - valleyLeft,
            119 + random() * 39,
            17 + random() * 45,
            3 + random() * 9,
            colours.snow[0],
            0.12 + random() * 0.19,
        );
    }
    ctx.restore();
}

function drawLandscape() {
    const { hills, snow } = colours;
    for (let row = 0; row < 2; row++) {
        for (let x = -8; x < valleyWidth + 14; x += 3 + random() * 7) {
            const distance = random();
            const base = 147 + 13 * row + Math.sin(x * 0.032 + row * 3) * 6 + random() * 5;
            pine(
                x,
                base,
                9 + distance * (19 + row * 12),
                4 + distance * 9,
                hills[row + 1],
                hills[0],
                snow[1],
                0,
            );
            if (distance > 0.57) {
                bloom(x, base - 1, 12 + random() * 13, 4 + random() * 7, snow[0], 0.47);
            }
        }
    }

    washShapes(
        [
            'M0 159Q49 153 93 168T189 171Q227 165 275 170T371 165 457 149Q487 149 520 158V270H0Z',
            'M0 179Q70 193 114 180T211 177Q267 186 335 177T453 165Q491 172 520 166V270H0Z',
            `M0 221Q65 202 107 212T193 195Q234 190 283 200T374 204 460 188Q499 183 520 193V${valleyHeight}H0Z`,
        ],
        [
            gradient(149, 195, [
                [0, snow[2]],
                [0.56, snow[1]],
                [1, snow[0]],
            ]),
            gradient(163, 227, [
                [0, snow[1]],
                [0.5, snow[0]],
                [1, snow[1]],
            ]),
            gradient(188, valleyHeight, [
                [0, snow[0]],
                [0.37, snow[1]],
                [0.67, snow[0]],
                [1, snow[0]],
            ]),
        ],
    );

    for (let i = 0; i < 115; i++) {
        bloom(
            random() * valleyWidth,
            158 + random() * (valleyHeight - 158),
            10 + random() * 40,
            1.5 + random() * 5,
            snow[i % 3],
            0.09 + random() * 0.25,
        );
    }
}

function drawTrail() {
    const { snow } = colours;
    washShapes(
        [
            'M222 207Q236 210 240 219Q242 229 231 242Q222 258 235 286Q247 310 261 334Q287 373 346 396H508Q395 352 320 296Q254 265 250 250Q247 233 248 219L243 205Z',
        ],
        [
            gradient(207, valleyHeight, [
                [0, snow[0]],
                [0.4, snow[1]],
                [1, snow[0]],
            ]),
        ],
        0.48,
    );

    for (let i = 0; i < 23; i++) {
        const step = i / 23;
        ctx.save();
        ctx.translate(
            233 + 11 * step + 175 * step ** 2 + (i % 2 ? 2 : -2) * (1 + step),
            211 + 185 * step ** 1.5,
        );
        ctx.rotate(-0.35);
        bloom(0, 0, 0.8 + step * 2, 0.35 + step, snow[2], 0.53);
        ctx.restore();
    }
}

function paintSnowDetails() {
    const { snow, wood, pine: greens } = colours;
    const patches = new Path2D(
        'M7 247q30-14 64-10l-13 3 23 2q-30 3-72 13Zm59 15q25-12 45-10l-6 4 13-1-5 4-28 6Zm218-31q30-16 72-17l-5 4 16 1-18 5q-47 4-64 10Zm65 29q36-11 49-10l4 2 21-2-33 11-19-1-22 4Zm77-50q29-12 46-11l-9 6 23-1-19 5Z',
    );
    fill(patches, snow[2], 0.21);
    fill(
        new Path2D(
            'M-105 302q34-15 80-16l-12 3 23 1q-40 6-73 15Zm164 1q28-13 67-14l-6 4q-23 2-49 12Zm179 12q45-17 96-16l-17 5 24-2q-41 5-70 14-21 0-33 4Zm175-29q46-14 76-12l-9 2 34 1q-61 4-101 12Zm121 22q39-12 69-11l-15 3 24 1q-33 2-70 12Z',
        ),
        snow[2],
        0.19,
    );
    for (const [x, y, size] of [
        [53, 243, 8],
        [105, 227, 12],
        [134, 246, 6],
        [164, 221, 5],
        [294, 246, 10],
        [320, 257, 14],
        [405, 233, 12],
        [459, 258, 10],
        [-108, 301, 13],
        [-63, 276, 9],
        [37, 293, 12],
        [94, 319, 16],
        [280, 307, 13],
        [328, 286, 8],
        [386, 321, 16],
        [536, 289, 10],
        [579, 315, 14],
        [634, 280, 10],
        [-197, 286, 11],
        [-164, 347, 17],
        [-83, 373, 17],
        [17, 358, 11],
        [123, 374, 15],
        [359, 354, 13],
        [412, 371, 16],
        [554, 351, 11],
        [654, 373, 16],
        [745, 291, 14],
        [784, 347, 12],
        [-258, 318, 14],
        [-218, 372, 13],
        [827, 292, 13],
        [867, 365, 17],
        [930, 314, 14],
        [964, 355, 15],
    ]) {
        bloom(x, y, size * 1.9, size * 0.42, snow[2], 0.41);
        bloom(x, y - 2, size, size * 0.31, wood[2], 0.24);
        for (let i = 0; i < 9; i++) {
            const start = x + (random() - 0.5) * size * 0.55;
            const tip = start + (random() - 0.5) * size * 2.1;
            const top = y - size * (0.32 + random() * 0.9);
            stroke(
                new Path2D(`M${start},${y} Q${(start + tip) / 2},${top + 3} ${tip},${top}`),
                i % 3 ? wood[1] : greens[0],
                0.29 + random() * 0.42,
                0.32 + random() * 0.46,
            );
            if (i % 3 === 0) {
                stroke(new Path2D(`M${(start + tip) / 2},${(y + top) / 2} l-2,-3`), wood[1], 0.4, 0.52);
            }
        }
    }
}

const cabinBulbs = [];
const upstairsVisitor = new Set();
let chimneyOutlet;
const lampColours = {
    red: [
        [143, 55, 48],
        [248, 102, 90],
    ],
    green: [
        [67, 113, 67],
        [153, 211, 107],
    ],
    gold: [
        [175, 122, 64],
        [255, 212, 139],
    ],
};

function cabinCell([x, y]) {
    const column = Math.floor((x + valleyLeft + cabinOffset) / cellWidth);
    const row = Math.floor((y + valleyTop) / cellHeight);
    return row * dither.width + column;
}

function drawCabin() {
    const { wood, snow, light, highlight, pine: greens, berry } = colours;
    const width = 88;
    const depth = 56;
    const wallHeight = 48;
    const roofPeak = 93;
    const angle = Math.PI / 180;
    const yaw = -23 * angle;
    const elevation = 7 * angle;
    const right = Math.cos(yaw);
    const back = Math.sin(yaw);
    const slope = Math.sin(elevation);
    const up = Math.cos(elevation);

    function project([x, y, z]) {
        return [166 + x * right + y * back, 205 + (x * back - y * right) * slope - z * up];
    }

    function outline(points, close = true) {
        const path = new Path2D();
        for (const point of points) {
            path.lineTo(...project(point));
        }
        if (close) path.closePath();
        return path;
    }

    function plane(points, paint, opacity = 1) {
        fill(outline(points), paint, opacity);
    }

    function mark(points, paint, weight, opacity) {
        stroke(outline(points, false), paint, weight, opacity);
    }

    function warmWindow(points, padding, from, to) {
        plane(points, wood[0]);
        plane(
            padding,
            gradient(from, to, [
                [0, highlight],
                [1, light],
            ]),
        );
    }

    const [frontFootX, frontFootY] = project([44, 0, 0]);
    const [sideFootX, sideFootY] = project([0, depth / 2, 0]);
    bloom(frontFootX, frontFootY + 1, 54, 5.5, snow[2], 0.86);
    bloom(sideFootX, sideFootY + 1, 23, 5, snow[2], 0.68);

    // The gable and near roof occlude the base of the far-side chimney.
    plane(
        [
            [66, 34, 72],
            [77, 34, 60],
            [77, 34, 96],
            [66, 34, 96],
        ],
        snow[2],
    );
    plane(
        [
            [66, 34, 72],
            [66, 45, 72],
            [66, 45, 96],
            [66, 34, 96],
        ],
        wood[0],
    );
    for (const z of [75, 80, 85, 90, 94]) {
        mark(
            [
                [66, 45, z],
                [66, 34, z],
                [77, 34, z],
            ],
            wood[0],
            0.78,
            0.85,
        );
        mark(
            [
                [69 + (z % 4), 34, z],
                [69 + (z % 4), 34, z - 3],
            ],
            snow[1],
            0.69,
            0.78,
        );
    }
    plane(
        [
            [65, 33, 97],
            [78, 33, 97],
            [78, 46, 97],
            [65, 46, 97],
        ],
        snow[0],
    );
    mark(
        [
            [65, 46, 97],
            [65, 33, 97],
            [78, 33, 97],
        ],
        snow[0],
        1.3,
        0.92,
    );
    chimneyOutlet = cabinCell(project([71.5, 39.5, 97]));

    const front = [
        [0, 0, 0],
        [width, 0, 0],
        [width, 0, wallHeight],
        [44, 0, roofPeak],
        [0, 0, wallHeight],
    ];
    const side = [
        [0, 0, 0],
        [0, depth, 0],
        [0, depth, wallHeight],
        [0, 0, wallHeight],
    ];
    for (const [wall, wash, start, stop] of [
        [
            side,
            gradient(148, 209, [
                [0, wood[0]],
                [0.5, wood[1]],
                [1, wood[0]],
            ]),
            [0, 0],
            [0, depth],
        ],
        [
            front,
            gradient(126, 209, [
                [0, wood[0]],
                [0.53, wood[1]],
                [1, wood[0]],
            ]),
            [0, 0],
            [width, 0],
        ],
    ]) {
        const path = outline(wall);
        fill(path, wash);
        ctx.save();
        ctx.clip(path);
        for (let z = 4; z < roofPeak; z += 4.1) {
            mark(
                [
                    [...start, z],
                    [...stop, z],
                ],
                wood[0],
                1.15,
                0.82,
            );
            const a = 0.05 + random() * 0.35;
            const b = 0.55 + random() * 0.45;
            mark(
                [
                    [start[0] + (stop[0] - start[0]) * a, start[1] + (stop[1] - start[1]) * a, z - 0.9],
                    [start[0] + (stop[0] - start[0]) * b, start[1] + (stop[1] - start[1]) * b, z - 1.2],
                ],
                wood[2],
                0.64,
                0.6,
            );
        }
        ctx.restore();
    }

    plane(
        [
            [0, 0, 0],
            [width, 0, 0],
            [width, 0, 5],
            [0, 0, 5],
        ],
        snow[2],
    );
    plane(
        [
            [0, 0, 0],
            [0, depth, 0],
            [0, depth, 5],
            [0, 0, 5],
        ],
        wood[0],
    );
    mark(
        [
            [0.9, 0, 6],
            [0.9, 0, 44],
        ],
        wood[2],
        1.25,
        0.78,
    );
    for (let z = 9; z < 45; z += 4.1) {
        const [logX, logY] = project([1.5, -0.4, z]);
        disc(logX, logY, 1.18, wood[2], 0.7);
    }

    const eave = 43;
    const snowCap = 2;
    const frontOverhang = -2.5;
    const backOverhang = depth + 5;
    const ridge = roofPeak + snowCap;
    const roof = outline([
        [-5, frontOverhang, eave + snowCap],
        [44, frontOverhang, ridge],
        [44, backOverhang, ridge],
        [-5, backOverhang, eave + snowCap],
    ]);
    // The cabin faces hide the far roof slope. Its front fascia is visible.
    mark(
        [
            [-5, frontOverhang, eave - 1],
            [44, frontOverhang, roofPeak - 1],
            [93, frontOverhang, eave - 1],
        ],
        wood[0],
        2.45,
        0.95,
    );
    fill(
        roof,
        gradient(108, 170, [
            [0, snow[0]],
            [0.7, snow[0]],
            [1, snow[1]],
        ]),
    );

    const roofSnowHeight = (x) => eave + snowCap + ((x + 5) * (roofPeak - eave)) / 49;
    ctx.save();
    ctx.clip(roof);
    for (const y of [3, 16, 39, 51]) {
        const x = 30 - random() * 13;
        mark(
            [
                [x, y, roofSnowHeight(x)],
                [x - 12, y + 2, roofSnowHeight(x - 12)],
                [0, y + 2, roofSnowHeight(0)],
            ],
            snow[1],
            0.7 + random() * 0.68,
            0.56,
        );
    }
    ctx.restore();

    mark(
        [
            [-5, frontOverhang, eave + snowCap],
            [44, frontOverhang, ridge],
            [93, frontOverhang, eave + snowCap],
        ],
        snow[0],
        1.65,
        0.96,
    );
    mark(
        [
            [-5, frontOverhang, eave + snowCap],
            [-5, backOverhang, eave + snowCap],
        ],
        snow[0],
        1.4,
        0.85,
    );
    for (let bulb = 0; bulb < 15; bulb++) {
        const x = bulb * (88 / 14);
        const z = roofSnowHeight(Math.min(x, 88 - x)) - 2.9;
        cabinBulbs.push({
            cell: cabinCell(project([x, frontOverhang - 0.2, z])),
            colour: ['gold', 'red', 'green'][bulb % 3],
            phase: bulb * 1.77,
        });
    }
    for (const x of [9, 15, 83, 91]) {
        const z = roofSnowHeight(Math.min(x, 88 - x));
        mark(
            [
                [x, frontOverhang, z - 0.8],
                [x, frontOverhang, z - 2.6],
            ],
            snow[0],
            0.64,
            0.66,
        );
    }

    const [windowX, windowY] = project([23, 0, 24]);
    bloom(windowX, windowY, 25, 17, light, 0.4);
    warmWindow(
        [
            [10, 0, 13],
            [36, 0, 13],
            [36, 0, 34],
            [10, 0, 34],
        ],
        [
            [13, 0, 15],
            [33, 0, 15],
            [33, 0, 32],
            [13, 0, 32],
        ],
        170,
        193,
    );
    plane(
        [
            [23, 0, 31],
            [29, 0, 24.5],
            [26.5, 0, 24.5],
            [31, 0, 18],
            [15.5, 0, 18],
            [20, 0, 24.5],
            [17.5, 0, 24.5],
        ],
        greens[0],
    );
    mark(
        [
            [17, 0, 18.5],
            [28.5, 0, 19],
        ],
        greens[1],
        0.8,
        0.85,
    );
    mark(
        [
            [23.5, 0, 15.5],
            [23.5, 0, 18.5],
        ],
        wood[0],
        1.5,
        0.86,
    );
    for (const [i, [x, z]] of [
        [21, 26],
        [25, 27],
        [19, 21],
        [25.3, 22],
        [27, 19.5],
        [21.5, 19],
    ].entries()) {
        cabinBulbs.push({
            cell: cabinCell(project([x, 0, z])),
            colour: i % 2 ? 'green' : 'red',
            phase: 2.1 + i * 2.37,
        });
    }
    mark(
        [
            [23, 0, 15],
            [23, 0, 32],
        ],
        wood[1],
        0.92,
    );
    mark(
        [
            [13, 0, 23],
            [33, 0, 23],
        ],
        wood[1],
        0.91,
    );
    mark(
        [
            [9, 0, 12.5],
            [37, 0, 12.5],
        ],
        snow[0],
        1.35,
        0.85,
    );
    mark(
        [
            [14, 0, 61],
            [44, 0, 87],
            [74, 0, 61],
        ],
        wood[2],
        1,
        0.74,
    );
    warmWindow(
        [
            [36, 0, 55],
            [52, 0, 55],
            [52, 0, 69],
            [36, 0, 69],
        ],
        [
            [39, 0, 57],
            [49, 0, 57],
            [49, 0, 67],
            [39, 0, 67],
        ],
        139,
        151,
    );
    for (const [x, z] of [
        [45.1, 65.4],
        [46.7, 65.5],
        [46.4, 63.9],
        [44.9, 61],
        [46.4, 61],
        [47.8, 61],
        [45.1, 59.4],
        [47, 59.4],
        [47.6, 57.8],
    ]) {
        upstairsVisitor.add(cabinCell(project([x, 0, z])));
    }
    mark(
        [
            [44, 0, 57],
            [44, 0, 67],
        ],
        wood[1],
        0.87,
    );
    mark(
        [
            [39, 0, 62],
            [49, 0, 62],
        ],
        wood[1],
        0.72,
    );
    mark(
        [
            [35, 0, 54.5],
            [53, 0, 54.5],
        ],
        snow[1],
        0.94,
        0.85,
    );
    warmWindow(
        [
            [0, 15, 14],
            [0, 43, 14],
            [0, 43, 34],
            [0, 15, 34],
        ],
        [
            [0, 18, 16],
            [0, 40, 16],
            [0, 40, 32],
            [0, 18, 32],
        ],
        167,
        193,
    );
    mark(
        [
            [0, 29, 16],
            [0, 29, 32],
        ],
        wood[1],
        0.78,
    );
    mark(
        [
            [0, 18, 24],
            [0, 40, 24],
        ],
        wood[1],
        0.8,
    );
    mark(
        [
            [0, 14, 13],
            [0, 44, 13],
        ],
        snow[0],
        0.85,
        0.82,
    );

    plane(
        [
            [49, 0, 3],
            [73, 0, 3],
            [73, 0, 30],
            [49, 0, 30],
        ],
        wood[0],
    );
    plane(
        [
            [52, 0, 3],
            [70, 0, 3],
            [70, 0, 28],
            [52, 0, 28],
        ],
        wood[1],
    );
    for (const x of [55, 61, 67])
        mark(
            [
                [x, 0, 4],
                [x, 0, 27],
            ],
            wood[2],
            0.6,
            0.6,
        );
    const [wreathX, wreathY] = project([61, 0, 20]);
    disc(wreathX, wreathY, 3.6, greens[0]);
    const wreath = new Path2D();
    wreath.arc(wreathX, wreathY, 2.7, 0, Math.PI * 2);
    stroke(wreath, greens[1], 1.6);
    disc(wreathX, wreathY + 2.5, 0.88, berry);
    disc(...project([68, 0, 12]), 0.72, light);

    // The porch and its steps share the cabin's floor plane.
    plane(
        [
            [46, -16, 5],
            [79, -16, 5],
            [79, 0, 5],
            [46, 0, 5],
        ],
        snow[1],
    );
    plane(
        [
            [46, -16, 5],
            [79, -16, 5],
            [79, -16, 0],
            [46, -16, 0],
        ],
        wood[0],
    );
    plane(
        [
            [48, -21, 2],
            [76, -21, 2],
            [76, -16, 2],
            [48, -16, 2],
        ],
        snow[0],
    );
    for (const x of [47, 78]) {
        plane(
            [
                [x - 1.5, -13, 4],
                [x + 1.5, -13, 4],
                [x + 1.5, -13, 31],
                [x - 1.5, -13, 31],
            ],
            wood[1],
        );
        mark(
            [
                [x + 0.65, -13, 5],
                [x + 0.65, -13, 29],
            ],
            wood[2],
            0.82,
            0.86,
        );
    }
    plane(
        [
            [44, -16, 31],
            [81, -16, 31],
            [81, 0, 39],
            [44, 0, 39],
        ],
        wood[0],
    );
    plane(
        [
            [43, -17, 32.5],
            [81.5, -17, 32.5],
            [81, 0, 40],
            [44, 0, 40],
        ],
        snow[1],
    );
    mark(
        [
            [43, -17, 32.5],
            [53, -17, 32.2],
            [64, -17, 32.7],
            [72, -17, 32.2],
            [82, -17, 32.5],
        ],
        snow[0],
        1.6,
        0.9,
    );
    const [lanternX, lanternY] = project([76, 0, 21]);
    bloom(lanternX, lanternY, 8.5, 9, light, 0.42);
    plane(
        [
            [74, 0, 18],
            [78, 0, 18],
            [78, 0, 24],
            [74, 0, 24],
        ],
        wood[0],
    );
    plane(
        [
            [75, 0, 19],
            [77, 0, 19],
            [77, 0, 23],
            [75, 0, 23],
        ],
        light,
    );

    // Broken snow banks overlap the footing and the outside corners of the steps.
    plane(
        [
            [-3, -1, -1],
            [2, -1, 3],
            [11, -1, 3.9],
            [19, -1, 2.6],
            [28, -1, 4.1],
            [40, -1, 2],
            [44, -1, -1],
        ],
        snow[1],
        0.8,
    );
    for (let x = -1; x <= 87; x += 5.4) {
        if (x > 43 && x < 80) continue;
        const [px, py] = project([x, -1, 0.5 + random() * 2.7]);
        bloom(px, py, 4 + random() * 5, 2 + random() * 1.8, snow[0], 0.86);
    }
    for (let y = -2; y <= depth; y += 8.4) {
        const [px, py] = project([-0.7, y, random() * 2.2]);
        bloom(px, py, 4.2 + random() * 2.5, 2.1, snow[0], 0.83);
    }
    const [porchX, porchY] = project([64, -21, 0]);
    bloom(porchX, porchY + 0.9, 19, 4.5, snow[0], 0.69);
    bloom(windowX, windowY + 27, 22, 7, light, 0.32);
}

function paintForest(trees) {
    const { pine: greens, snow } = colours;
    for (const [x, base, tall, wide] of trees) {
        bloom(x, base, wide * 0.77, 5, snow[2], 0.66);
        const weathered = random() < 0.37;
        pine(
            x,
            base,
            tall,
            wide,
            weathered ? colours.wood[0] : greens[0],
            weathered ? colours.wood[2] : greens[1],
            greens[2],
            1,
        );
        if (tall < 100) {
            bloom(x, base - 5, wide * 0.62, tall * 0.15, snow[0], 0.71);
        }
    }
}

function finishPaper() {
    const image = ctx.getImageData(0, 0, artwork.width, artwork.height);
    const { data } = image;
    const pigment = new Uint8ClampedArray(data);
    for (let y = 0; y < artwork.height; y++) {
        for (let x = 0; x < artwork.width; x++) {
            const index = (y * artwork.width + x) * 4;
            const pools = Math.sin(x * 0.058 + Math.sin(y * 0.07) * 1.8) * Math.cos(y * 0.073 + x * 0.013);
            const fibres = Math.sin(x * 0.91 + y * 0.15) * Math.sin(y * 0.77);
            const cabin = Math.max(
                0,
                1 -
                    ((x / scale - valleyLeft - cabinOffset - 230) / 93) ** 4 -
                    ((y / scale - valleyTop - 168) / 62) ** 4,
            );
            const drag = 1 - cabin * 0.55;
            const dx = Math.round((pools * 1.8 + Math.sin(y * 0.43 + x * 0.19) * 1.1) * drag);
            const dy = Math.round((Math.sin(x * 0.34 + y * 0.41) + Math.cos(y * 0.093 + x * 0.17)) * drag);
            const sampleX = Math.max(0, Math.min(artwork.width - 1, x + dx));
            const sampleY = Math.max(0, Math.min(artwork.height - 1, y + dy));
            const sample = (sampleY * artwork.width + sampleX) * 4;
            const grain = (random() - 0.52) * 16 + pools * 5 + fibres * 3.3;
            data[index + 3] = pigment[sample + 3];
            const absorbency = 0.42 + (1 - pigment[sample + 1] / 255) * 0.88;
            for (let channel = 0; channel < 3; channel++) {
                data[index + channel] = pigment[sample + channel] + grain * absorbency;
            }
        }
    }
    ctx.putImageData(image, 0, 0);
}

function paintLandscape() {
    ctx.clearRect(0, 0, width, height);
    seed = 2020811446;
    ctx.save();
    ctx.translate(valleyLeft, valleyTop);
    drawMountains();
    ctx.save();
    ctx.translate(-valleyLeft, 0);
    ctx.scale(width / valleyWidth, 1);
    drawLandscape();
    ctx.restore();

    ctx.save();
    ctx.translate(cabinOffset, 0);
    drawTrail();
    ctx.restore();

    paintForest([
        [-287, 199, 78, 39],
        [-263, 193, 48, 30],
        [-241, 197, 70, 34],
        [-221, 194, 65, 37],
        [-200, 191, 86, 40],
        [-177, 197, 57, 27],
        [-149, 194, 74, 34],
        [-129, 192, 65, 27],
        [-112, 192, 81, 34],
        [-92, 197, 58, 30],
        [-68, 187, 67, 29],
        [-46, 186, 53, 27],
        [-22, 184, 67, 29],
        [31, 176, 73, 35],
        [55, 174, 47, 25],
        [84, 179, 61, 34],
        [115, 182, 50, 27],
        [132, 186, 65, 32],
        [167, 172, 40, 23],
        [206, 187, 81, 34],
        [239, 191, 69, 30],
        [291, 192, 51, 26],
        [318, 196, 67, 30],
        [344, 197, 47, 24],
        [394, 209, 139, 53],
        [410, 178, 56, 28],
        [437, 183, 77, 39],
        [468, 190, 98, 42],
        [507, 188, 78, 37],
        [533, 193, 73, 31],
        [551, 196, 68, 37],
        [571, 197, 85, 37],
        [595, 193, 57, 26],
        [612, 190, 69, 30],
        [644, 194, 81, 39],
        [665, 202, 70, 35],
        [695, 190, 71, 37],
        [715, 189, 55, 28],
        [739, 193, 82, 41],
        [758, 197, 66, 31],
        [782, 199, 72, 38],
        [809, 201, 77, 38],
        [833, 202, 68, 32],
        [863, 198, 87, 40],
        [886, 198, 59, 32],
        [915, 190, 79, 32],
        [939, 194, 65, 32],
        [964, 198, 81, 37],
        [991, 194, 67, 32],
    ]);
    paintSnowDetails();
    ctx.save();
    ctx.translate(cabinOffset, 0);
    drawCabin();
    ctx.restore();
    // Keep the foreground trees independent of the cabin's brush marks.
    seed = 207511118;
    paintForest([
        [-3, 241, 143, 56],
        [327, 235, 65, 38],
        [379, 232, 87, 53],
        [465, 243, 142, 67],
        [515, 248, 152, 64],
        [-90, 241, 149, 60],
        [-148, 264, 205, 90],
        [597, 237, 120, 49],
        [663, 260, 184, 78],
        [-224, 273, 189, 87],
        [752, 241, 125, 54],
        [811, 272, 173, 74],
        [-286, 253, 124, 59],
        [880, 241, 120, 61],
        [971, 265, 156, 74],
    ]);
    ctx.restore();
    finishPaper();
}

seed = 27128;
const flakes = Array.from({ length: 226 }, () => ({
    x: random() * width,
    y: random() * height,
    speed: 4 + random() * 19,
    opacity: 0.26 + random() * 0.66,
}));

const dither = document.createElement('canvas');
dither.width = 710;
dither.height = Math.round((dither.width * height) / width);
const cellWidth = width / dither.width;
const cellHeight = height / dither.height;
const ditherContext = dither.getContext('2d', { willReadFrequently: true });
const ditherPixels = ditherContext.createImageData(dither.width, dither.height);
const bayer4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ditherRate = 18;
const cellCount = dither.width * dither.height;
const firstColour = new Uint8Array(cellCount);
const secondColour = new Uint8Array(cellCount);
const ditherMargin = new Float32Array(cellCount);
const ditherAcross = new Float32Array(cellCount * 2);
const ditherAlong = new Float32Array(cellCount * 2);
const ditherPalette = makePalette();
let lastDitherTick = -1;

function makePalette() {
    const swatches = [
        ...colours.hills,
        ...colours.snow,
        ...colours.pine,
        ...colours.wood,
        colours.highlight,
        colours.light,
        colours.berry,
        ...colours.ditherSwatches,
    ];
    return swatches.map((hex) => {
        const rgb = [
            parseInt(hex.slice(1, 3), 16),
            parseInt(hex.slice(3, 5), 16),
            parseInt(hex.slice(5, 7), 16),
        ];
        return { rgb, r: rgb[0] * 0.85, g: rgb[1] * 1.15, b: rgb[2] * 0.75 };
    });
}

function prepareDither() {
    ditherContext.clearRect(0, 0, dither.width, dither.height);
    ditherContext.drawImage(artwork, 0, 0, dither.width, dither.height);
    const { data } = ditherContext.getImageData(0, 0, dither.width, dither.height);

    for (let y = 0; y < dither.height; y++) {
        for (let x = 0; x < dither.width; x++) {
            const index = y * dither.width + x;
            const offset = index * 4;
            ditherPixels.data[offset + 3] = data[offset + 3];
            if (!data[offset + 3]) continue;

            const r = data[offset] * 0.85;
            const g = data[offset + 1] * 1.15;
            const b = data[offset + 2] * 0.75;
            let nearest = 0;
            let error = Infinity;
            for (let i = 0; i < ditherPalette.length; i++) {
                const colour = ditherPalette[i];
                const distance = (r - colour.r) ** 2 + (g - colour.g) ** 2 + (b - colour.b) ** 2;
                if (distance < error) {
                    error = distance;
                    nearest = i;
                }
            }

            // Find a second swatch whose mixture with the nearest one reconstructs the sample.
            const first = ditherPalette[nearest];
            const redError = r - first.r;
            const greenError = g - first.g;
            const blueError = b - first.b;
            let other = nearest;
            let mix = 0;
            for (let i = 0; i < ditherPalette.length; i++) {
                if (i === nearest) continue;
                const candidate = ditherPalette[i];
                const dr = candidate.r - first.r;
                const dg = candidate.g - first.g;
                const db = candidate.b - first.b;
                const span = dr ** 2 + dg ** 2 + db ** 2;
                if (span > 70 ** 2) continue;
                const ratio = Math.max(
                    0,
                    Math.min(1, (redError * dr + greenError * dg + blueError * db) / span),
                );
                const distance =
                    (redError - dr * ratio) ** 2 +
                    (greenError - dg * ratio) ** 2 +
                    (blueError - db * ratio) ** 2 +
                    span * ratio * (1 - ratio) * 0.11;
                if (distance < error) {
                    error = distance;
                    other = i;
                    mix = ratio;
                }
            }

            // Keep the same ordering across a patch so neighboring cells use the same dot pattern.
            firstColour[index] = Math.min(nearest, other);
            secondColour[index] = Math.max(nearest, other);
            const threshold = (bayer4[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
            const orderedMix = nearest <= other ? mix : 1 - mix;
            ditherMargin[index] = orderedMix - threshold;

            const across = x * 0.024 + y * 0.052 + Math.sin(y * 0.063 - x * 0.018) * 1.28;
            const along = y * 0.077 - x * 0.02 + Math.sin(y * 0.043 + x * 0.036) * 0.94;
            const pair = index * 2;
            ditherAcross[pair] = Math.sin(across) * 0.19;
            ditherAcross[pair + 1] = Math.cos(across) * 0.19;
            ditherAlong[pair] = Math.sin(along) * 0.1;
            ditherAlong[pair + 1] = Math.cos(along) * 0.1;
        }
    }
    lastDitherTick = -1;
}

function paintCabinLights(seconds) {
    const { data } = ditherPixels;
    for (const { cell, colour, phase } of cabinBulbs) {
        const offset = cell * 4;
        if (data[offset + 3] < 128) continue;
        const pulse = Math.sin(seconds * 2.9 + phase) + 0.38 * Math.sin(seconds * 6.2 - phase);
        data.set(lampColours[colour][pulse > 0 ? 1 : 0], offset);
    }

    const visit = seconds % 22;
    const visibility = Math.min(1, (visit - 6) * 3, (10 - visit) * 3);
    if (visibility <= 0) return;
    for (const cell of upstairsVisitor) {
        const x = cell % dither.width;
        const y = Math.floor(cell / dither.width);
        const threshold = (bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        const offset = cell * 4;
        if (threshold < visibility && data[offset] > 132 && data[offset] - data[offset + 2] > 16) {
            data.set([42, 37, 45], offset);
        }
    }
}

const woodlandTones = new Map(
    ditherPalette.map((source) => {
        let best = source;
        let bestDistance = Infinity;
        for (const swatch of ditherPalette) {
            const distance =
                (source.r * 0.69 - swatch.r) ** 2 +
                (source.g * 0.69 - swatch.g) ** 2 +
                (source.b * 0.69 - swatch.b) ** 2;
            if (distance < bestDistance) {
                best = swatch;
                bestDistance = distance;
            }
        }
        const [r, g, b] = source.rgb;
        return [(r << 16) | (g << 8) | b, best.rgb];
    }),
);

function easeBetween(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
}

function figureDensity(x, z, walk, bob, facing) {
    const head = Math.exp(
        -(((x - 0.027 * (1 - facing)) / (0.13 + 0.02 * facing)) ** 2 + ((z - 0.84 - bob) / 0.118) ** 2),
    );
    const coat = Math.exp(-((x / (0.165 + 0.053 * facing)) ** 2 + ((z - 0.51 - bob) / 0.24) ** 4));
    const stride = walk * Math.max(0, 0.31 - z) * 0.5;
    const stance = 0.05 + facing * 0.024;
    const legs =
        Math.max(
            Math.exp(-(((x + stance - stride) / 0.074) ** 2)),
            Math.exp(-(((x - stance + stride) / 0.074) ** 2)),
        ) * Math.exp(-(((z - 0.17) / 0.15) ** 2));
    return Math.max(head * 0.96, coat * 0.94, legs * 0.83);
}

function paintWoodlandFigures(seconds) {
    const moment = (seconds % 47) - 7.5;
    const arrive = 7.4;
    const leave = 10.6;
    const end = 18.2;
    if (moment <= 0 || moment >= end) return;

    const approach = easeBetween(moment / arrive);
    const departure = easeBetween((moment - leave) / (end - leave));
    const facing =
        easeBetween((moment - arrive + 0.42) / 0.78) * easeBetween((leave + 0.52 - moment) / 0.86);
    const worldX = valleyLeft + 326 + 86 * approach + 73 * departure;
    const worldY = valleyTop + 219 + 53 * approach + 20 * departure;
    const size = 19 + 8 * approach + 2 * departure;
    const footColumn = Math.floor(worldX / cellWidth);
    const footRow = Math.floor(worldY / cellHeight);
    const walk = Math.sin((approach * 86 + departure * 73) * 0.63) * (1 - facing);
    const bob = Math.abs(walk) * 0.055;
    const visibility = easeBetween(moment / 1.6) * easeBetween((end - moment) / 3.4);
    const { data } = ditherPixels;

    for (let sy = footRow - Math.ceil((size * 1.1) / cellHeight); sy <= footRow; sy++) {
        const z = ((footRow - sy) * cellHeight) / size;
        for (let sx = footColumn - 7; sx <= footColumn + 7; sx++) {
            const x = ((sx - footColumn) * cellWidth) / size;
            const shape = figureDensity(x, z, walk, bob, facing);
            const trail = figureDensity(x + 0.14, z + 0.048, walk, bob, facing);
            const density = visibility * (shape * 0.94 + trail * 0.23 * (1 - facing * 0.8));
            const threshold = (bayer4[(sy & 3) * 4 + (sx & 3)] + 0.5) / 16;
            if (density <= threshold) continue;

            const cell = (sy * dither.width + sx) * 4;
            const [r, g, b] = [data[cell], data[cell + 1], data[cell + 2]];
            // Leave the darker branches in front as the figure enters the clearing.
            if (data[cell + 3] < 128 || (r + g * 2 + b) / 4 < 71) continue;
            const shadow = woodlandTones.get((r << 16) | (g << 8) | b);
            if (shadow) data.set(shadow, cell);
        }
    }

    if (facing > 0.92) {
        const faceRow = footRow - Math.round((size * 0.84) / cellHeight);
        for (const side of [-1, 1]) {
            const eye = (faceRow * dither.width + footColumn + side) * 4;
            if (data[eye + 3] >= 128) data.set([96, 113, 140], eye);
        }
    }
}

function paintChimneySmoke(seconds) {
    const column = chimneyOutlet % dither.width;
    const row = Math.floor(chimneyOutlet / dither.width);
    const height = 24;
    ditherContext.save();
    ditherContext.fillStyle = colours.snow[0];

    for (let rise = 1; rise < height; rise++) {
        const age = rise / height;
        const y = row - rise;
        const wind = age * (10 + 2.2 * Math.sin(seconds * 0.8 - age * 7));
        const centre = column + wind + age * 1.9 * Math.sin(age * 13 - seconds * 1.5);
        const spread = 0.75 + age * 2.65;
        const puff = 0.74 + 0.21 * Math.sin(rise * 0.53 - seconds * 3.5);
        ditherContext.globalAlpha = (0.53 - age * 0.29) * puff;

        for (let x = Math.floor(centre - 2.4 * spread); x <= centre + 2.4 * spread; x++) {
            const offset = (x - centre) / spread;
            const density = Math.exp(-(offset ** 2)) * (1 - age) ** 0.74 * puff;
            const threshold = (bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
            if (density > threshold) ditherContext.fillRect(x, y, 1, 1);
        }
    }
    ditherContext.restore();
}

function paintDither(tick) {
    if (tick !== lastDitherTick) {
        const seconds = tick / ditherRate;
        const acrossCos = Math.cos(-seconds * 0.53);
        const acrossSin = Math.sin(-seconds * 0.53);
        const alongCos = Math.cos(seconds * 0.37);
        const alongSin = Math.sin(seconds * 0.37);

        // Each cell resolves to one palette colour for the entire frame.
        for (let index = 0; index < cellCount; index++) {
            const offset = index * 4;
            if (!ditherPixels.data[offset + 3]) continue;
            const pair = index * 2;
            const margin =
                ditherMargin[index] +
                ditherAcross[pair] * acrossCos +
                ditherAcross[pair + 1] * acrossSin +
                ditherAlong[pair] * alongCos +
                ditherAlong[pair + 1] * alongSin;
            const [red, green, blue] =
                ditherPalette[margin >= 0 ? secondColour[index] : firstColour[index]].rgb;
            ditherPixels.data[offset] = red;
            ditherPixels.data[offset + 1] = green;
            ditherPixels.data[offset + 2] = blue;
        }
        paintWoodlandFigures(seconds);
        paintCabinLights(seconds);
        ditherContext.putImageData(ditherPixels, 0, 0);
        paintChimneySmoke(seconds);
        lastDitherTick = tick;
    }
    display.save();
    display.imageSmoothingEnabled = false;
    display.drawImage(dither, 0, 0, canvas.width, canvas.height);
    display.restore();
}

const skyContext = skyCanvas.getContext('2d');
const skyColours = {
    bright: [189, 199, 215],
    silver: [148, 164, 189],
    dim: [96, 113, 140],
    wash: [80, 100, 133],
};
const starRays = [
    [0, -1],
    [-1, 0],
    [1, 0],
    [0, 1],
];
let skyState;
let lastSkyTick = -1;

function skyGrain(x, y) {
    let hash = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
    return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

function cloudNoise(x, y) {
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    const fractionX = x - cellX;
    const fractionY = y - cellY;
    const u = fractionX * fractionX * (3 - 2 * fractionX);
    const v = fractionY * fractionY * (3 - 2 * fractionY);
    const top = skyGrain(cellX, cellY) * (1 - u) + skyGrain(cellX + 1, cellY) * u;
    const bottom = skyGrain(cellX, cellY + 1) * (1 - u) + skyGrain(cellX + 1, cellY + 1) * u;
    return top * (1 - v) + bottom * v;
}

function layoutSky() {
    const skyBounds = skyCanvas.getBoundingClientRect();
    const artBounds = canvas.getBoundingClientRect();
    if (!skyBounds.width || !skyBounds.height) return;

    skyCanvas.width = Math.ceil(skyBounds.width / 1.9);
    skyCanvas.height = Math.ceil(skyBounds.height / 1.9);
    const pixels = skyContext.createImageData(skyCanvas.width, skyCanvas.height);
    const artStyle = getComputedStyle(canvas);
    let artWidth = artBounds.width;
    let artHeight = artBounds.height;
    let artLeft = artBounds.left - skyBounds.left;
    let artTop = artBounds.top - skyBounds.top;
    if (artStyle.objectFit === 'cover') {
        const artScale = Math.max(artWidth / width, artHeight / height);
        artLeft += (artWidth - width * artScale) * (parseFloat(artStyle.objectPosition) / 100);
        artTop += artHeight - height * artScale;
        artWidth = width * artScale;
        artHeight = height * artScale;
    }

    const skyline = new Uint16Array(skyCanvas.width);
    for (let x = 0; x < skyCanvas.width; x++) {
        const screenX = ((x + 0.5) * skyBounds.width) / skyCanvas.width;
        const column = Math.max(
            0,
            Math.min(dither.width - 1, Math.floor(((screenX - artLeft) * dither.width) / artWidth)),
        );
        let row = 0;
        while (row < dither.height && ditherPixels.data[(row * dither.width + column) * 4 + 3] < 14) row++;
        const horizon = artTop + (row * artHeight) / dither.height;
        skyline[x] = Math.max(
            0,
            Math.min(skyCanvas.height, Math.floor((horizon * skyCanvas.height) / skyBounds.height) - 1),
        );
    }

    const moonX = Math.round(skyCanvas.width * 0.72);
    const radius = Math.max(7, Math.min(12, Math.round(skyCanvas.width * 0.019)));
    const moonY = Math.round(Math.min(skyCanvas.height * 0.29, skyline[moonX] * 0.52));
    seed = 39817;
    const stars = Array.from({ length: Math.ceil((skyCanvas.width * skyCanvas.height) / 1720) }, () => {
        const x = Math.floor(random() * skyCanvas.width);
        return {
            x,
            y: Math.floor(random() * skyline[x]),
            brightness: random(),
            rate: 1.1 + random() * 2.3,
            phase: random() * Math.PI * 2,
        };
    });
    const cells = skyCanvas.width * skyCanvas.height;
    const washBase = new Float32Array(cells);
    const washThreshold = new Float32Array(cells);
    const washWave = new Float32Array(cells * 2);
    const skyDepth = Math.max(1, ...skyline);
    for (let x = 0; x < skyCanvas.width; x++) {
        for (let y = 0; y < skyline[x]; y++) {
            const index = y * skyCanvas.width + x;
            const u = x / skyCanvas.width;
            const v = y / skyDepth;
            const cloud =
                cloudNoise(u * 5.4 + 3, v * 7.2 + u * 0.4 + 17) * 0.72 +
                cloudNoise(u * 13 + 29, v * 16.3 + 6) * 0.28;
            const band = Math.max(0, (cloud - 0.38) * 67);
            const grain = skyGrain(x + 719, y + 133);
            const order = (bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
            const drift = u * 5.9 + v * 11.5 + cloud * 2.1;
            washBase[index] = Math.max(0, v - 0.21) * 26 + band - 6;
            washThreshold[index] = grain * 0.86 + order * 0.14;
            washWave[index * 2] = Math.sin(drift) * 5.5;
            washWave[index * 2 + 1] = Math.cos(drift) * 5.5;
        }
    }
    skyState = { pixels, skyline, moonX, moonY, radius, stars, washBase, washThreshold, washWave };
    lastSkyTick = -1;
    paintSky(currentDitherTick());
}

function skyPixel(x, y, rgb, alpha) {
    if (x < 0 || x >= skyCanvas.width || y < 0 || y >= skyState.skyline[x]) return;
    const offset = (y * skyCanvas.width + x) * 4;
    const { data } = skyState.pixels;
    if (data[offset + 3] > alpha) return;
    data[offset] = rgb[0];
    data[offset + 1] = rgb[1];
    data[offset + 2] = rgb[2];
    data[offset + 3] = alpha;
}

function paintSky(tick) {
    if (!skyState || lastSkyTick === tick) return;
    const { pixels, stars, radius, washBase, washThreshold, washWave } = skyState;
    const { bright, silver, dim, wash } = skyColours;
    const seconds = tick / ditherRate;
    const moonX = skyState.moonX + Math.round(Math.sin(seconds * 0.11) * 2);
    const moonY = skyState.moonY + Math.round(Math.sin(seconds * 0.14));
    pixels.data.fill(0);

    const waveCos = Math.cos(seconds * 0.3);
    const waveSin = Math.sin(seconds * 0.3);
    for (let cell = 0; cell < washThreshold.length; cell++) {
        if (!washThreshold[cell]) continue;
        const pair = cell * 2;
        const haze = washBase[cell] + washWave[pair] * waveCos + washWave[pair + 1] * waveSin;
        const opacity = Math.floor(haze / 9 + 1 - washThreshold[cell]) * 9;
        if (opacity <= 0) continue;
        const offset = cell * 4;
        pixels.data[offset] = wash[0];
        pixels.data[offset + 1] = wash[1];
        pixels.data[offset + 2] = wash[2];
        pixels.data[offset + 3] = opacity;
    }

    for (const { x, y, brightness, rate, phase } of stars) {
        if (Math.hypot(x - moonX, y - moonY) < radius + 5) continue;
        const pulse = (0.5 + Math.sin(seconds * rate + phase) * 0.5) ** 2;
        const alpha = 43 + brightness * 61 + pulse * (39 + brightness * 66);
        skyPixel(x, y, brightness + pulse * 0.19 > 0.84 ? bright : silver, alpha);
        if (brightness > 0.91 && pulse > 0.69) {
            for (const [dx, dy] of starRays)
                skyPixel(x + dx, y + dy, silver, Math.round(alpha * (pulse - 0.3)));
        }
    }

    const glow = 0.14 + Math.sin(seconds * 0.24) * 0.016;
    const moonlight = Math.sin(seconds * 0.16) * 0.035;
    for (let dy = -radius - 6; dy <= radius + 6; dy++) {
        for (let dx = -radius - 6; dx <= radius + 6; dx++) {
            const x = moonX + dx;
            const y = moonY + dy;
            const distance = Math.hypot(dx, dy);
            const threshold = (bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
            if (distance > radius) {
                const fringe = Math.max(0, glow - (distance - radius) * 0.024);
                if (threshold < fringe) skyPixel(x, y, dim, 74);
                continue;
            }
            const surfaceX = dx / radius;
            const surfaceY = dy / radius;
            const surfaceZ = Math.sqrt(Math.max(0, 1 - surfaceX ** 2 - surfaceY ** 2));
            const sunlight = surfaceX * 0.72 - surfaceY * 0.17 + surfaceZ * (0.69 + moonlight * 0.27);
            if (sunlight < 0) {
                skyPixel(x, y, dim, 23 + 46 * surfaceZ);
                continue;
            }
            const maria =
                Math.exp(-((surfaceX + 0.29) ** 2 + (surfaceY + 0.19) ** 2) / 0.13) +
                0.65 * Math.exp(-((surfaceX - 0.34) ** 2 + (surfaceY - 0.24) ** 2) / 0.12);
            const tone = Math.max(0, sunlight * 0.89 - 0.35 * maria);
            const colour = sunlight < 0.21 ? dim : threshold < tone ? bright : silver;
            const edge = Math.min(1, (radius + 0.6 - distance) / 1.5);
            skyPixel(x, y, colour, (101 + 145 * Math.min(1, Math.sqrt(sunlight))) * edge);
        }
    }
    skyContext.putImageData(pixels, 0, 0);
    lastSkyTick = tick;
}

const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionKey = `christmas-landscape:motion:${location.pathname}`;
const savedMotion = readMotion();
let frame = null;
let lastTime = null;
let elapsed = restoredTime(savedMotion?.elapsed);
let snowElapsed = restoredTime(savedMotion?.snowElapsed);
let inView = true;

function readMotion() {
    try {
        return JSON.parse(sessionStorage.getItem(motionKey));
    } catch {
        return null;
    }
}

function restoredTime(value) {
    return Number.isFinite(value) && value >= 0 ? value : 0;
}

function saveMotion() {
    try {
        sessionStorage.setItem(motionKey, JSON.stringify({ elapsed, snowElapsed }));
    } catch {
        // The animation can still run when the browser blocks session storage.
    }
}

function currentDitherTick() {
    return preference.matches ? 0 : Math.floor(elapsed * ditherRate);
}

function paint() {
    display.clearRect(0, 0, canvas.width, canvas.height);
    const tick = currentDitherTick();
    paintSky(tick);
    paintDither(tick);
    display.save();
    display.globalCompositeOperation = 'source-atop';
    display.scale(scale, scale);
    display.fillStyle = colours.highlight;
    const flakeStep = preference.matches ? 3 : 1;
    for (let index = 0; index < flakes.length; index += flakeStep) {
        const flake = flakes[index];
        const x =
            (flake.x + snowElapsed * flake.speed * 0.28 + Math.sin(snowElapsed + flake.y) * 4 + width) %
            width;
        const y = (flake.y + snowElapsed * flake.speed) % height;
        display.globalAlpha = flake.opacity;
        display.fillRect(
            Math.floor(x / cellWidth) * cellWidth,
            Math.floor(y / cellHeight) * cellHeight,
            cellWidth,
            cellHeight,
        );
    }
    display.restore();
}

function animate(time) {
    if (lastTime !== null) {
        const delta = (time - lastTime) / 1000;
        elapsed += delta;
        snowElapsed += delta * (preference.matches ? 0.25 : 1);
    }
    lastTime = time;
    paint();
    frame = requestAnimationFrame(animate);
}

function updateMotion() {
    cancelAnimationFrame(frame);
    lastTime = null;
    paint();
    if (!document.hidden && inView) {
        frame = requestAnimationFrame(animate);
    }
}

preference.addEventListener('change', updateMotion);
window.addEventListener('pagehide', saveMotion);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveMotion();
    updateMotion();
});
const visibilityObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateMotion();
});
visibilityObserver.observe(skyCanvas.parentElement);
paintLandscape();
prepareDither();
layoutSky();
const skyResize = new ResizeObserver(layoutSky);
skyResize.observe(skyCanvas.parentElement);
updateMotion();
