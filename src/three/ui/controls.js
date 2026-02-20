// src/three/ui/controls.js
export function bindControls({ colorInputEl, onColor }) {
  const handler = (e) => onColor?.(e.target.value);
  colorInputEl.addEventListener("input", handler);
  return () => colorInputEl.removeEventListener("input", handler);
}
