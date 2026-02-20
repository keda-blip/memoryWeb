<!-- src/App.vue -->
<script setup lang="ts">
import Aurora from "./components/Aurora.vue";

import { onMounted, onBeforeUnmount, ref } from "vue";
import { createThreeApp } from "./three/initThree";
import { ParticleShow } from "./three/particles/particleSystem";
import { createHandTracker } from "./three/gestures/handTracker";
import { createGestureStateMachine } from "./three/gestures/gestureState";
import { GESTURE_EVENT } from "./three/gestures/gestureState";
import YearReviewMain from "./pages/YearReviewMain.vue";

const canvasRef = ref<HTMLCanvasElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);

const showMain = ref(false);
const hint = ref(
  "张开手掌探索环境\n握拳可凝聚粒子"
);

let three = null;
let particles = null;
let tracker = null;
let gsm = null;
let raf = 0;

enum Stage {
  FLOATING,
  ENVELOPE,
  FLOATING_2,
  CAKE,
  DISSOLVE
}

const auroraThemes = [
  {
    name: "calm-polar",
    layer1: ['#171D22', '#7339C6', '#171D22'],
    layer2: ['#07131a', '#2bf7d6', '#07131a'],
  },
  {
    name: "warm-flame",
    layer1: ['#1a0f0f', '#ff5c5c', '#1a0f0f'],
    layer2: ['#2a0b00', '#ffb347', '#2a0b00'],
  },
  {
    name: "neon-dream",
    layer1: ['#050014', '#8f5bff', '#050014'],
    layer2: ['#001014', '#00f5ff', '#001014'],
  },
  {
    name: "forest-spirit",
    layer1: ['#06110a', '#2fdc8f', '#06110a'],
    layer2: ['#AAC157', '#7cffb2', '#AAC157'],
  },
  {
    name: "cosmic-rose",
    layer1: ['#160a14', '#ff6fae', '#160a14'],
    layer2: ['#1a0012', '#b983ff', '#1a0012'],
  },
  {
    name: "abyss-cold",
    layer1: ['#02030a', '#3b6cff', '#02030a'],
    layer2: ['#AA5AB5', '#7A55BE', '#AA5AB5'],
  }
];

const currentTheme = ref(auroraThemes[0]);
const auroraBoost = ref({
  amplitude: 1.0,
  speed: 1.0,
})

let stage = Stage.FLOATING;
function stopCamera() {
  const video = videoRef.value;
  if (!video) return;

  const stream = video.srcObject as MediaStream | null;
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
  }

  video.srcObject = null;
  // 有些浏览器需要顺手 pause 一下更稳
  video.pause?.();
  video.load();
}
function loop() {
  const dt = three.clock.getDelta();

  // 1) 手势
  tracker.getHand().then((hand) => {
    const g = gsm.classify(hand);

    if (g.event === GESTURE_EVENT.CLOSE) {
      if (stage === Stage.FLOATING) {
        particles.setMode("envelope");
        stage = Stage.ENVELOPE;
      } else if (stage === Stage.FLOATING_2) {
        particles.setMode("cake");
        stage = Stage.CAKE;
      }
    }

    if (g.event === GESTURE_EVENT.OPEN) {
      if (stage === Stage.ENVELOPE) {
        particles.setMode("floating");
        stage = Stage.FLOATING_2;
      } else if (stage === Stage.CAKE) {
        particles.setMode("dissolve");
        stage = Stage.DISSOLVE;
      }
    }
  });

  // 2) 更新粒子
  particles.update(dt);

  // 3) 渲染
  three.renderer.render(three.scene, three.camera);

  // 4) 当消散到几乎不可见，就进入主页面
  if (particles.mode === "dissolve" && particles.mat.opacity < 0.06) {
    showMain.value = true;
    tracker?.stop?.();   // 停检测循环（如果你的 tracker 有）
    stopCamera();        // ✅ 真正关闭摄像头
    cancelAnimationFrame(raf);
    return;
  }

  raf = requestAnimationFrame(loop);
}



onMounted(async () => {
  if (!canvasRef.value) throw new Error("canvasRef is null");
  if (!videoRef.value) throw new Error("videoRef is null");

  // 主页面已经显示就不初始化
  if (showMain.value) return;
  // ✅ 等 DOM & layout 稳定
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

  // Three
  three = createThreeApp({ canvas: canvasRef.value, transparent: true });
  // 确保传递正确的颜色值
  particles = new ParticleShow(three.scene, { count: 18000, color: "#ffffff" });
  canvasRef.value!.style.pointerEvents = 'none';

  particles.setMode("floating");

  // 手势
  gsm = createGestureStateMachine();
  tracker = await createHandTracker(videoRef.value);

  raf = requestAnimationFrame(loop);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  unbind?.();
  tracker?.stop?.();
  stopCamera();
  particles?.destroy?.();
  three?.dispose?.();
});

let lastScrollY = 0;
let scrollCooldown = false;
let scrollEndTimer = 0;


const auroraPulse = ref(false);
let pulseTimer = 0;

function triggerAuroraPulse() {
  // ✅ 呼吸动画（视觉响应）
  breatheAurora();

  // ✅ 主题切换（可保留，但建议加冷却）
  if (scrollCooldown) return;
  scrollCooldown = true;

  let next;
  do {
    next = auroraThemes[Math.floor(Math.random() * auroraThemes.length)];
  } while (next.name === currentTheme.value.name);

  currentTheme.value = next;

  setTimeout(() => {
    scrollCooldown = false;
  }, 900);
}

const auroraBreath = ref(false);
let breathTimer = 0;
let breathing = false;

function breatheAurora() {
  if (breathing) return;
  breathing = true;
  // 先移除，保证能重复触发
  auroraBreath.value = false;

  requestAnimationFrame(() => {
    auroraBreath.value = true;

    clearTimeout(breathTimer);
    breathTimer = window.setTimeout(() => {
      auroraBreath.value = false;
      breathing = false;
    }, 650); // 比动画时间稍长
  });
}


</script>

<template>
  <div class="bg">
    <div class="bottom"></div>

    <div class="aurora-wrap" :class="{ breath: auroraBreath }">
      <div class="aurora-layer aurora-layer-1">
        <Aurora :color-stops="currentTheme.layer1" :amplitude="auroraBoost.amplitude" :blend="0.5"
          :speed="auroraBoost.speed" :intensity="1.0" class="w-full h-full" />
      </div>

      <div class="aurora-layer aurora-layer-2">
        <Aurora :color-stops="currentTheme.layer2" :amplitude="auroraBoost.amplitude" :blend="0.45"
          :speed="auroraBoost.speed" :flow-x="-0.14" :flow-y="0.06" :intensity="0.85" class="w-full h-full" />
      </div>
    </div>
  </div>

  <div class="app">
    <!-- 粒子开场层 -->
    <div v-if="!showMain" class="intro">
      <video ref="videoRef" class="hidden-video" autoplay playsinline muted></video>
      <canvas ref="canvasRef" class="fx"></canvas>

      <div class="hint-bottom">
        {{ hint }}
      </div>
    </div>

    <!-- 主页 -->
    <div v-else class="main">
      <YearReviewMain @section-change="triggerAuroraPulse" />
    </div>
  </div>
</template>

<style scoped>
/* 背景栈：永远铺满屏幕 */
.bg {
  position: fixed;
  inset: 0;
  z-index: 0;
}

/* 最底的黑底 */
.bottom {
  position: absolute;
  inset: 0;
  background: black;
}

/* Aurora 在黑底上方 */
.aurora-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.aurora-layer-1 {
  opacity: 0.85;
  mix-blend-mode: screen;
  /* ✅ 更像光的叠加 */
}

/* 第二层：做“亮色极光带” */
.aurora-layer-2 {
  opacity: 0.55;
  mix-blend-mode: screen;
  /* ✅ 提亮叠加 */
  transform: scale(1.08);
  /* ✅ 略放大避免纹理重叠太明显 */
  filter: saturate(1.25) contrast(1.05);
}

/* App 层在背景上方 */
.app {
  position: fixed;
  z-index: 10;
  overflow: hidden;
  inset: 0;
  overflow: hidden;
}

/* 粒子层：透明，不要再画黑色背景，否则会遮住 Aurora */
.intro {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: transparent;
  /* 🔴 关键：不要黑底 */
}

/* Three canvas */
.fx {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 1;
}

.hidden-video {
  position: fixed;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* 新的提示文本样式 - 位于底部 */
.hint-bottom {
  position: absolute;
  bottom: 40px;
  /* 距离底部40px */
  left: 50%;
  transform: translateX(-50%);
  font-size: 2rem;
  /* 增大字体 */
  color: rgba(255, 255, 255, 0.6);
  /* 白色高透明度 */
  text-align: center;
  word-break: break-word;
  /* 文本换行 */
  font-weight: 500;
  /* 字重 */
  letter-spacing: 15px;
  /* 字间距 */
}

.main {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow-y: scroll;
  /* ✅ 允许主页面滚动 */
  overflow-x: hidden;
  z-index: 10;
  inset: 0;
  -webkit-overflow-scrolling: touch;
  scroll-snap-type: y mandatory;
  scroll-behavior: smooth;
  scroll-padding-top: 64px;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
  scrollbar-gutter: stable both-edges;
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE 10+ */
}

.main::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
  /* Chrome / Safari / Edge */
}

.aurora-wrap {
  position: absolute;
  inset: 0;
  transform-origin: 50% 50%;
  will-change: transform, filter;
}

@keyframes aurora-breath {
  0% {
    transform: scale(1);
    filter: brightness(1.0) saturate(1);
  }

  45% {
    transform: scale(1.1);
    filter: brightness(1.08) saturate(1.15);
  }

  100% {
    transform: scale(1);
    filter: brightness(1) saturate(1);
  }
}

.aurora-wrap.breath {
  animation: aurora-breath 600ms cubic-bezier(0.18, 0.9, 0.22, 1) both;
}

</style>