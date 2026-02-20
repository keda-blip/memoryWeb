// src/three/gestures/handTracker.js
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";
import "@tensorflow/tfjs-backend-webgl";
import * as tf from "@tensorflow/tfjs-core";
import "@mediapipe/hands";

export async function createHandTracker(videoEl) {
  await tf.setBackend("webgl");
  await tf.ready();

  const model = handPoseDetection.SupportedModels.MediaPipeHands;
  const detectorConfig = {
    runtime: "mediapipe",
    modelType: "lite",
    solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
  };

  const detector = await handPoseDetection.createDetector(model, detectorConfig);

  async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: 640, height: 480 },
      audio: false,
    });
    videoEl.srcObject = stream;
    await videoEl.play();
  }

  async function getHand() {
    // 返回第一只手（单手交互）
    const hands = await detector.estimateHands(videoEl, {
      flipHorizontal: true,
    });
    return hands?.[0] || null;
  }

  function stop() {
    // 1. 停摄像头
    if (videoEl.srcObject) {
      videoEl.srcObject.getTracks().forEach(t => t.stop());
      videoEl.srcObject = null;
    }

    // 2. 关闭 MediaPipe Hands（最关键）
    hands.close();
  }


  await startCamera();
  return { getHand, stop };
}
