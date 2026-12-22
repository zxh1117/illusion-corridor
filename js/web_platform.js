// Web Platform Adapter for 《错位碑廊》 (Illusion Match — WebGL 3D & HTML5 Canvas 2D)

class WebPlatformAdapter {
  constructor() {
    this.isWX = false;
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.safeTop = 0;
    this.safeBottom = 0;
    this.capsule = { top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0 };
  }

  refreshMetrics(containerEl = null) {
    if (containerEl) {
      const rect = containerEl.getBoundingClientRect();
      this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(420, Math.round(rect.height || window.innerHeight));
    } else {
      this.width = Math.max(320, window.innerWidth || 1280);
      this.height = Math.max(420, window.innerHeight || 720);
    }
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  vibrate(type = 'light') {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(type === 'medium' ? 18 : 8);
      } catch {
        // Ignore blocked haptics
      }
    }
  }

  createAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    return Ctx ? new Ctx() : null;
  }

  onLifecycle({ onShow, onHide }) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (onHide) onHide();
      } else {
        if (onShow) onShow();
      }
    });
  }

  getStorage(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  setStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  // Export a high-res architectural souvenir postcard PNG from WebGL / 2D Canvas
  downloadPostcard(sourceCanvas, overlayCanvas, { levelRoman, levelTitle, movesUsed, score, rendererLabel }) {
    try {
      const out = document.createElement('canvas');
      const w = sourceCanvas.width || 1000;
      const h = sourceCanvas.height || 800;
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      ctx.drawImage(sourceCanvas, 0, 0, w, h);
      if (overlayCanvas && overlayCanvas !== sourceCanvas) {
        ctx.drawImage(overlayCanvas, 0, 0, w, h);
      }

      // Elegant postcard frame ribbon at bottom
      const bandH = Math.round(Math.max(76, h * 0.1));
      const grad = ctx.createLinearGradient(0, h - bandH * 1.4, 0, h);
      grad.addColorStop(0, 'rgba(18, 24, 42, 0)');
      grad.addColorStop(0.45, 'rgba(18, 24, 42, 0.72)');
      grad.addColorStop(1, 'rgba(18, 24, 42, 0.92)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h - bandH * 1.4, w, bandH * 1.4);

      const scale = Math.max(1, w / 960);
      ctx.fillStyle = '#ffe599';
      ctx.font = `700 ${Math.round(24 * scale)}px "PingFang SC", "Noto Sans SC", system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`错位碑廊 · 第 ${levelRoman} 幕「${levelTitle}」`, Math.round(32 * scale), h - bandH * 0.56);

      ctx.fillStyle = 'rgba(255, 248, 232, 0.85)';
      ctx.font = `500 ${Math.round(14 * scale)}px "PingFang SC", "Noto Sans SC", system-ui, sans-serif`;
      ctx.fillText(`步数 ${movesUsed} · 共鸣 ${score} · ${rendererLabel}`, Math.round(32 * scale), h - bandH * 0.24);

      const link = document.createElement('a');
      link.download = `illusion-match-${levelRoman}-${levelTitle}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      return true;
    } catch {
      return false;
    }
  }
}

export const platform = new WebPlatformAdapter();
