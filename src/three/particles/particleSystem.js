// src/three/particles/particleSystem.js
import * as THREE from "three";
import {
    makeEnvelopePoints,
    makeCakePoints,
    makeDissolvePoints,
    makeFloatingPoints,
} from "./shapes.js";

const SNAP_ANGLE = Math.PI / 4; // 45°

function makeColors(count, hex) {
    const c = new THREE.Color(hex);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        col[i * 3 + 0] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
    }
    return col;
}

export class ParticleShow {
    constructor(scene, { count = 18000, color = "#6440a3" } = {}) {
        this.scene = scene;
        this.count = count;
        this.color = color;

        // ===== 模式 & 时间 =====
        this.mode = "floating";        // floating | envelope | cake | dissolve
        this.floatTime = 0;

        // ===== 初始粒子形态 =====
        this.targetPositions = makeFloatingPoints(this.count);
        this.currentPositions = this.targetPositions.slice(0);

        this.group = new THREE.Group();
        this.group.position.y = 5;
        scene.add(this.group);

        // 用来控制姿态平滑归位
        this.targetRotationX = 0;
        this.rotationLerp = 0.08; // 平滑速度（0.05~0.12 都可）

        // ===== Geometry =====
        this.geom = new THREE.BufferGeometry();
        this.geom.setAttribute(
            "position",
            new THREE.BufferAttribute(this.currentPositions, 3)
        );

        // 确保颜色被正确设置
        this.geom.setAttribute(
            "color",
            new THREE.BufferAttribute(makeColors(this.count, this.color), 3)
        );

        this.mat = new THREE.PointsMaterial({
            size: 0.09,           // floating 稍大
            vertexColors: true,   // 确保启用顶点颜色
            transparent: true,
            opacity: 0.6,         // floating 更轻
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        this.points = new THREE.Points(this.geom, this.mat);
        this.group.add(this.points);

        // ===== 动效参数 =====
        this.baseRotate = 0.15;
        this.rotateBoost = 1.0;
        this.spread = 0.0;
    }


    setColor(hex) {
        this.color = hex;

        // 主粒子 colors
        const col = this.geom.getAttribute("color");
        const c = new THREE.Color(hex);
        for (let i = 0; i < this.count; i++) {
            col.array[i * 3 + 0] = c.r;
            col.array[i * 3 + 1] = c.g;
            col.array[i * 3 + 2] = c.b;
        }
        col.needsUpdate = true;
    }

    setMode(mode) {
        if (this.mode === mode) return;
        this.mode = mode;

        if (mode === "floating") {
            this.targetPositions = makeFloatingPoints(this.count);
            this.mat.size = 0.09;
            this.mat.opacity = 0.6;
            this.rotateBoost = 1.0;
            this.spread = 0.0;

            // 确保在切换回浮动模式时重新设置颜色
            this.setColor(this.color);
        }

        if (mode === "envelope") {
            this.targetPositions = makeEnvelopePoints(this.count);
            this.mat.size = 0.06;
            this.mat.opacity = 0.95;
            this.rotateBoost = 5;
            const curX = this.group.rotation.x;

            // 目标候选：+30° 和 -30°
            const pos = SNAP_ANGLE;
            const neg = -SNAP_ANGLE;

            // 选离当前角度更近的那个
            this.targetRotationX =
                Math.abs(curX - pos) < Math.abs(curX - neg) ? pos : neg;
        }

        if (mode === "cake") {
            this.targetPositions = makeCakePoints(this.count);
            this.mat.size = 0.06;
            this.mat.opacity = 0.95;
            this.rotateBoost = 5;
            this.group.position.y = 5;
            const curX = this.group.rotation.x;

            // 目标候选：+30° 和 -30°
            const pos = SNAP_ANGLE;
            const neg = -SNAP_ANGLE;

            // 选离当前角度更近的那个
            this.targetRotationX =
                Math.abs(curX - pos) < Math.abs(curX - neg) ? pos : neg;
        }

        if (mode === "dissolve") {
            this.targetPositions = makeDissolvePoints(this.count);
        }
    }


    // 手势驱动参数：握拳=收缩+加速；张开=扩散+形态更"呼吸"
    setGestureState({ isFist, isOpen }) {
        if (isFist) {
            this.rotateBoost = 2.2;
            this.spread = Math.max(this.spread - 0.06, 0.0);
        } else if (isOpen) {
            this.rotateBoost = 1.0;
            this.spread = Math.min(this.spread + 0.06, 1.0);
        } else {
            // 中间态：缓慢回归
            this.rotateBoost += (1.0 - this.rotateBoost) * 0.05;
            this.spread += (0.0 - this.spread) * 0.03;
        }
    }

    update(dt) {
        this.floatTime += dt;

        // ===== 姿态平滑归位（只在非 floating 状态）=====
        if (this.mode !== "floating") {
            this.group.rotation.x +=
                (this.targetRotationX - this.group.rotation.x) * this.rotationLerp;
        }

        if (this.mode === "floating") {
            this.group.rotation.x += dt * this.baseRotate * 0.75;
        } else {
            this.group.rotation.y += dt * this.baseRotate * this.rotateBoost;
        }

        const pos = this.geom.getAttribute("position");
        const a = pos.array;
        const t = this.targetPositions;
        const lerpK = this.mode === "dissolve" ? 0.08 : 0.06;

        for (let i = 0; i < a.length; i += 3) {
            a[i] += (t[i] - a[i]) * lerpK;
            a[i + 1] += (t[i + 1] - a[i + 1]) * lerpK;
            a[i + 2] += (t[i + 2] - a[i + 2]) * lerpK;

            if (this.mode === "floating") {
                const idx = i / 3;
                const tt = this.floatTime + idx * 0.1;
                a[i] += Math.sin(tt) * 0.004;
                a[i + 1] += Math.cos(tt * 1.3) * 0.005;
                a[i + 2] += Math.sin(tt * 0.7) * 0.004;
            }
        }

        pos.needsUpdate = true;

        if (this.mode === "dissolve") {
            this.mat.opacity += (0.0 - this.mat.opacity) * 0.02;
        }
    }

    destroy() {
        this.scene.remove(this.group);
        this.geom.dispose();
        this.mat.dispose();
    }
}