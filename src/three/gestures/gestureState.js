// src/three/gestures/gestureState.js
function dist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = (a.z || 0) - (b.z || 0);
    return Math.hypot(dx, dy, dz);
}

export const GESTURE_EVENT = {
    OPEN: "OPEN",
    CLOSE: "CLOSE",
    null: null,
};

// ===== 手势状态机 =====
export function createGestureStateMachine() {
    let lastState = "none"; // "open" | "fist" | "none"
    let lastTriggerAt = 0;

    function classify(hand) {
        // 没检测到手
        if (!hand || !hand.keypoints || hand.keypoints.length === 0) {
            lastState = "none";
            return {
                isOpen: false,
                isFist: false,
                event: null,
            };
        }

        const wrist = hand.keypoints[0];
        const tips = [8, 12, 16, 20].map(i => hand.keypoints[i]);
        const mcps = [5, 9, 13, 17].map(i => hand.keypoints[i]);

        // 计算张开程度
        let ratio = 0;
        for (let i = 0; i < 4; i++) {
            const tipD = dist(tips[i], wrist);
            const mcpD = Math.max(dist(mcps[i], wrist), 1e-6);
            ratio += tipD / mcpD;
        }
        ratio /= 4;

        const isOpen = ratio > 1.6;
        const isFist = ratio < 1.25;

        let event = null;
        const now = performance.now();

        // 防抖（600ms）
        if (now - lastTriggerAt > 600) {
            if (lastState === "fist" && isOpen) {
                event = GESTURE_EVENT.OPEN;
                lastTriggerAt = now;
            } else if (lastState === "open" && isFist) {
                event = GESTURE_EVENT.CLOSE;
                lastTriggerAt = now;
            }
        }

        if (isOpen) lastState = "open";
        else if (isFist) lastState = "fist";

        return {
            isOpen,
            isFist,
            event, // "OPEN" | "CLOSE" | null
            ratio, // 可选：调试用
        };
    }

    return { classify };
}

