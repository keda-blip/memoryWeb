// src/three/initThree.js
import * as THREE from "three";

export function createThreeApp({ canvas, transparent = true }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: transparent,
    powerPreference: "high-performance",
  });
  const scene = new THREE.Scene();
  scene.position.set(0, 0, 0);

  const camera = new THREE.PerspectiveCamera(
    45,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    200
  );
  camera.position.set(0, 5, 18);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  window.addEventListener("resize", resize);
  resize();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  const clock = new THREE.Clock();
  const dispose = () => {
    window.removeEventListener("resize", resize);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.context = null;
    renderer.domElement = null;
  };

  return { renderer, scene, camera, clock, resize, dispose, THREE };
}
