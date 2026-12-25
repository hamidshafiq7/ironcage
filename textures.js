/**
 * ============================================================================
 *  IRON CAGE 3D FPS — Procedural PBR-Style Canvas Textures (textures.js)
 *  Built by Hamid
 * ============================================================================
 *  Generates crisp corrugated steel shipping containers, concrete yard slabs,
 *  chain-link cage fencing, wooden crates, and catwalk grating entirely via
 *  HTML5 Canvas — zero external image downloads needed (GitHub Pages ready).
 * ============================================================================
 */

(function (global) {
  'use strict';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function configureRepeat(tex, rx, ry) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    return tex;
  }

  /** Sun-baked cracked concrete ground slab texture */
  function createConcreteTexture(repeatX = 18, repeatY = 18) {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext('2d');

    // Warm industrial concrete base
    ctx.fillStyle = '#7e7d78';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle aggregate grain
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 95 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Large slab expansion joints
    ctx.strokeStyle = 'rgba(40,40,38,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 508);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();

    // Oil/dirt patches
    for (let i = 0; i < 12; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      const r = 20 + Math.random() * 60;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
      grad.addColorStop(0, 'rgba(55,50,42,0.18)');
      grad.addColorStop(1, 'rgba(55,50,42,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    return configureRepeat(tex, repeatX, repeatY);
  }

  /** Corrugated steel shipping container texture */
  function createContainerTexture(baseHex, darkHex, stripeHex, labelText) {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 256);

    // Corrugated vertical ribs
    for (let x = 0; x < 512; x += 20) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, 0, 5, 256);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fillRect(x + 5, 0, 3, 256);
    }

    // Steel top & bottom frame rails
    ctx.fillStyle = darkHex;
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 240, 512, 16);
    ctx.fillRect(0, 0, 14, 256);
    ctx.fillRect(498, 0, 14, 256);

    // Accent stencil stripe
    ctx.fillStyle = stripeHex;
    ctx.fillRect(14, 34, 484, 8);

    // Subtle rust weathering near bottom
    for (let i = 0; i < 45; i++) {
      const rx = Math.random() * 512;
      const ry = 200 + Math.random() * 52;
      ctx.fillStyle = `rgba(92,48,22,${0.12 + Math.random() * 0.25})`;
      ctx.fillRect(rx, ry, 6 + Math.random() * 18, 4 + Math.random() * 14);
    }

    // Industrial ID stencil
    if (labelText) {
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(labelText, 38, 138);
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText('MAX GROSS 30,480 KG', 38, 164);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  /** Transparent chain-link fence texture for the iconic Iron Cage */
  function createChainLinkTexture(repeatX = 16, repeatY = 3) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);

    ctx.strokeStyle = 'rgba(210, 220, 228, 0.85)';
    ctx.lineWidth = 5;

    for (let i = -128; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i + 128, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }

    // Slight metallic highlight
    ctx.strokeStyle = 'rgba(90, 102, 114, 0.65)';
    ctx.lineWidth = 2;
    for (let i = -128; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i + 2, 0);
      ctx.lineTo(i + 130, 128);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    return configureRepeat(tex, repeatX, repeatY);
  }

  /** Industrial diamond-plate / grated steel floor for catwalks & ramps */
  function createSteelGrateTexture(repeatX = 6, repeatY = 2) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#38414a';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#53606c';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        ctx.strokeRect(x + 2, y + 2, 28, 28);
        ctx.fillStyle = '#252c33';
        ctx.fillRect(x + 8, y + 8, 16, 16);
      }
    }

    // Hazard trim lines along edges
    ctx.fillStyle = '#d99b1e';
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillStyle = '#1f2326';
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 14, 0);
      ctx.lineTo(x + 6, 10); ctx.lineTo(x - 8, 10);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    return configureRepeat(tex, repeatX, repeatY);
  }

  /** Wooden tactical supply crate texture */
  function createCrateTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(0, 0, 256, 256);

    // Planks
    for (let y = 0; y < 256; y += 42) {
      ctx.fillStyle = y % 84 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(0, y, 256, 40);
      ctx.fillStyle = '#5c3f24';
      ctx.fillRect(0, y + 40, 256, 2);
    }

    // Diagonal brace & border
    ctx.strokeStyle = '#5b3c20';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 238, 238);
    ctx.beginPath();
    ctx.moveTo(16, 240);
    ctx.lineTo(240, 16);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  global.IronCageTextures = {
    createConcreteTexture,
    createContainerTexture,
    createChainLinkTexture,
    createSteelGrateTexture,
    createCrateTexture
  };
})(window);
