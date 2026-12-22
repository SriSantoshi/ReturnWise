/** Labels and documents are drawn on a canvas, so no image or font downloads are needed. */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export function useCanvasTexture(width, height, draw, deps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const bars = (g, x, y, h) => {
  g.fillStyle = '#14182a';
  [3, 1, 4, 2, 1, 1, 5, 2, 2, 4, 1, 3, 1, 2, 4, 1, 3, 2].reduce((at, w) => { g.fillRect(at, y, w * 2, h); return at + w * 2 + 5; }, x);
};

export const paper = (title, lines, footer) => (g, w, h) => {
  g.fillStyle = '#f7f6f1'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8b6cff'; g.fillRect(0, 0, w, 18);
  g.fillStyle = '#151a2e'; g.font = 'bold 42px system-ui, sans-serif'; g.fillText(title, 30, 78);
  g.font = '28px system-ui, sans-serif';
  lines.forEach((t, i) => g.fillText(String(t).slice(0, 30), 30, 132 + i * 44));
  bars(g, 30, h - 112, 56);
  g.fillStyle = '#c0392b'; g.font = 'bold 23px system-ui, sans-serif'; g.fillText(footer, 30, h - 24);
};

export const coinFace = (symbol, color) => (g, w) => {
  g.fillStyle = color; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 12;
  g.beginPath(); g.arc(w / 2, w / 2, w * 0.38, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.font = `bold ${w * 0.46}px system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(symbol, w / 2, w / 2 + 8);
};
