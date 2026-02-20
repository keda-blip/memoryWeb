// src/three/particles/shapes.js
function rand(min, max) {
    return min + Math.random() * (max - min);
}

function pushPoint(arr, x, y, z) {
    arr.push(x, y, z);
}

export function makeEnvelopePoints(count) {
    // 信封：一个薄盒子 + 三角翻盖（点云）
    const pts = [];
    const bodyCount = Math.floor(count * 0.75);
    const flapCount = count - bodyCount;

    // body: rectangle plane (front)
    for (let i = 0; i < bodyCount; i++) {
        const x = rand(-6, 6);
        const y = rand(-3.5, 3.5);
        const z = rand(-0.1, 0.1);
        pushPoint(pts, x, y, z);
    }

    // flap: triangle plane
    // triangle with vertices (-6,0), (6,0), (0,4.5)
    for (let i = 0; i < flapCount; i++) {
        // barycentric sampling
        let u = Math.random();
        let v = Math.random();
        if (u + v > 1) {
            u = 1 - u;
            v = 1 - v;
        }
        const ax = -6, ay = 0;
        const bx = 6, by = 0;
        const cx = 0, cy = 4.5;
        const x = ax + u * (bx - ax) + v * (cx - ax);
        const y = ay + u * (by - ay) + v * (cy - ay);
        const z = rand(-0.2, 0.2);
        pushPoint(pts, x, y, z);
    }

    return new Float32Array(pts);
}

export function makeCakePoints(count) {
    // 蛋糕：两层圆柱 + 顶部蜡烛（点云）
    const pts = [];
    const candleRatio = 0.08;

    const candleCount = Math.floor(count * candleRatio);
    const baseCount = Math.floor((count - candleCount) * 0.68);
    const topCount = (count - candleCount) - baseCount;

    // base cylinder: radius 5.5, height 2.6, centered y=0
    for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 5.5 * Math.sqrt(Math.random());
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = rand(-1.3, 1.3);
        pushPoint(pts, x, y, z);
    }

    // top cylinder: radius 4, height 2, centered y=2.1
    for (let i = 0; i < topCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 4 * Math.sqrt(Math.random());
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = rand(1.1, 3.1);
        pushPoint(pts, x, y, z);
    }

    // candles: 5 candles, small cylinders, with tiny flame points
    const candlePositions = [
        [-2, 3.2, -1],
        [0, 3.2, -2],
        [2, 3.2, -1],
        [-1, 3.2, 1.5],
        [1.5, 3.2, 1.2],
    ];

    for (let i = 0; i < candleCount; i++) {
        const c = candlePositions[i % candlePositions.length];
        const a = Math.random() * Math.PI * 2;
        const r = 0.25 * Math.sqrt(Math.random());
        const x = c[0] + Math.cos(a) * r;
        const z = c[2] + Math.sin(a) * r;

        // candle body + flame distribution
        const t = Math.random();
        let y = c[1] + t * 2.2; // candle height ~2.2
        // flame (top few points)
        if (t > 0.88) y += rand(0.2, 0.9);

        pushPoint(pts, x, y, z);
    }

    return new Float32Array(pts);
}

export function makeDissolvePoints(count) {
    const pts = [];
    for (let i = 0; i < count; i++) {
        pushPoint(pts, rand(-25, 25), rand(-15, 15), rand(-25, 25));
    }
    return new Float32Array(pts);
}

export function makeRingPoints({ count, radius, thickness, y = 0 }) {
    const pts = [];
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const r = radius + (Math.random() - 0.5) * thickness;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const yy = y + (Math.random() - 0.5) * thickness * 0.2;
        pushPoint(pts, x, yy, z);
    }
    return new Float32Array(pts);
}

// shapes.js
export function makeFloatingPoints(count) {
    const pts = new Float32Array(count * 3);

    // 椭球半径（你可以调大/调扁）
    const rx = 18;
    const ry = 18;
    const rz = 18;

    for (let i = 0; i < count; i++) {
        // 1) 随机方向（单位球面）
        let x, y, z, len;
        do {
            x = Math.random() * 2 - 1;
            y = Math.random() * 2 - 1;
            z = Math.random() * 2 - 1;
            len = x * x + y * y + z * z;
        } while (len > 1 || len < 1e-6);

        len = Math.sqrt(len);
        x /= len; y /= len; z /= len;

        // 2) 半径：使用 “更偏向中心” 的分布，边缘更稀（消除硬边）
        // r = u^(p)，p>1 越靠中心；p<1 越靠边缘
        const u = Math.random();
        const r = Math.pow(u, 1.4); // 1.4~2.4 可调：越大越没有边界感

        pts[i * 3 + 0] = x * r * rx;
        pts[i * 3 + 1] = y * r * ry;
        pts[i * 3 + 2] = z * r * rz;
    }

    return pts;
}
