/*
 AI Insights Hotspot (Red Fort only)
 - Independent, modular add-on for DRISHTI
 - Supports both contexts:
   1) Custom Three.js AR viewer (window.arViewer)
   2) model-viewer overlay (slot-based hotspot)
 - On click, shows a slide-in side panel with a texture image and fetched insights from /api/insights
 - Pure vanilla JS (no frameworks). Does not modify existing systems.
*/
(function () {
  'use strict';

  // Configuration for AI Insights
  const CONFIG = {
    monumentId: 'red-fort',
    // Three.js viewer hotspot position (approx near entrance)
    hotspotPosition: { x: 0.0, y: 0.9, z: 1.0 },
    // model-viewer hotspot position (adjust if needed for perfect placement)
    mvHotspotPosition: '0 0.9 0.9',
    mvHotspotNormal: '0 1 0',

    coreColor: 0xff5a5a,
    haloColor: 0xffb3b3,
    pulseSpeed: 2.0,

    fetchUrl: '/api/insights',
    placeholderImage: 'assets/images/red-fort.jpeg',
  };

  function getOverlayMonumentId() {
    try {
      const p = new URLSearchParams(window.location.search);
      return (p.get('monument') || '').toLowerCase();
    } catch { return ''; }
  }

  const isRedFortContext = () => {
    if (window.arViewer && window.arViewer.currentMonument === CONFIG.monumentId) return true;
    return getOverlayMonumentId() === CONFIG.monumentId;
  };

  class AIInsightsHotspot {
    constructor() {
      this.initialized = false;
      this.disposed = false;

      // Three.js artifacts
      this.core = null;
      this.halo = null;
      this.group = null;
      this.clickHandler = null;
      this.touchHandler = null;
      this.animId = null;
      this.raycaster = (window.THREE ? new THREE.Raycaster() : null);
      this.mouse = (window.THREE ? new THREE.Vector2() : null);

      // model-viewer artifacts
      this.mv = null;
      this.mvHotspotEl = null;

      // Panel state
      this.panelEl = null;

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.tryInit(), { once: true });
      } else {
        this.tryInit();
      }
    }

    tryInit() {
      if (this.initialized || this.disposed) return;
      if (!isRedFortContext()) return;

      this.injectStyles();

      // Prefer Three.js AR viewer context
      const v = window.arViewer;
      if (v && v.isARActive && v.scene && v.camera && v.renderer) {
        this.initialized = true;
        this.createThreeHotspot(v);
        this.attachThreeInputHandlers(v);
        this.startThreeAnimationLoop();
        const originalExit = v.exitAR?.bind(v);
        if (originalExit) {
          v.exitAR = () => { try { this.dispose(v); } catch {} return originalExit(); };
        }
        return;
      }

      // Fallback: model-viewer overlay mode
      const mv = document.querySelector('model-viewer#monument-model');
      if (!mv) return;
      this.mv = mv;
      const attach = () => {
        if (this.initialized) return;
        this.initialized = true;
        this.createModelViewerHotspot(mv);
      };
      // Attach after model is loaded (ensures coordinate space ready)
      if (mv.complete) attach(); else mv.addEventListener('load', attach, { once: true });
    }

    injectStyles() {
      if (document.getElementById('ai-insights-styles')) return;
      const style = document.createElement('style');
      style.id = 'ai-insights-styles';
      style.textContent = `
        .ai-insights-panel {
          position: fixed; top: 0; right: 0; height: 100vh; width: min(380px, 95vw);
          transform: translateX(105%);
          transition: transform 420ms cubic-bezier(0.4, 0.0, 0.2, 1);
          z-index: 9999;
          background: linear-gradient(180deg, rgba(12,12,20,0.95) 0%, rgba(12,12,20,0.92) 100%);
          backdrop-filter: blur(12px);
          border-left: 1px solid rgba(255,255,255,0.12);
          box-shadow: -8px 0 24px rgba(0,0,0,0.4);
          color: #fff; display: flex; flex-direction: column;
        }
        .ai-insights-panel.visible { transform: translateX(0); }
        .ai-panel-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px; border-bottom: 1px solid rgba(255,255,255,0.12); }
        .ai-panel-title { margin: 0; font-size: 1.05rem; letter-spacing: 0.5px; }
        .ai-panel-close { background: transparent; border: none; color: #fff; font-size: 1.2rem; width: 36px; height: 36px; border-radius: 9px; cursor: pointer; }
        .ai-panel-close:hover { background: rgba(255,255,255,0.12); }
        .ai-image-wrap { width: 100%; height: 180px; overflow: hidden; border-bottom: 1px solid rgba(255,255,255,0.12); }
        .ai-image { width: 100%; height: 100%; object-fit: cover; display: block; filter: contrast(1.05) saturate(1.05); }
        .ai-content { padding: 14px 16px 20px; overflow: auto; }
        .ai-card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; }
        .ai-label { font-size: 0.75rem; opacity: 0.8; text-transform: uppercase; letter-spacing: 0.5px; }
        .ai-value { font-size: 0.95rem; margin-top: 4px; }
        .ai-loading { opacity: 0.85; font-size: 0.9rem; }

        /* model-viewer hotspot visuals */
        .ai-mv-hotspot { appearance: none; border: none; background: transparent; padding: 0; width: 26px; height: 26px; border-radius: 50%; position: relative; cursor: pointer; }
        .ai-mv-hotspot::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 50% 50%, #ff9b9b 0%, #ff5a5a 45%, rgba(255,90,90,0.9) 60%, rgba(255,90,90,0.0) 75%); box-shadow: 0 0 12px 4px rgba(255,90,90,0.6); animation: ai-pulse 1.6s infinite ease-in-out; }
        .ai-mv-hotspot::after { content: ""; position: absolute; inset: -8px; border-radius: 50%; background: radial-gradient(circle, rgba(255,179,179,0.25), rgba(255,179,179,0)); }
        @keyframes ai-pulse { 0%, 100% { transform: scale(1); filter: brightness(1); } 50% { transform: scale(1.18); filter: brightness(1.3); } }
      `;
      document.head.appendChild(style);
    }

    // =================== Three.js AR Viewer mode ===================
    createThreeHotspot(v) {
      if (!window.THREE) return;
      const group = new THREE.Group();
      const coreGeom = new THREE.SphereGeometry(0.10, 24, 24);
      const coreMat = new THREE.MeshBasicMaterial({ color: CONFIG.coreColor, transparent: true, opacity: 0.95 });
      const core = new THREE.Mesh(coreGeom, coreMat);
      const haloGeom = new THREE.SphereGeometry(0.18, 24, 24);
      const haloMat = new THREE.MeshBasicMaterial({ color: CONFIG.haloColor, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending });
      const halo = new THREE.Mesh(haloGeom, haloMat);
      group.add(core); group.add(halo);
      group.position.set(CONFIG.hotspotPosition.x, CONFIG.hotspotPosition.y, CONFIG.hotspotPosition.z);
      this.group = group; this.core = core; this.halo = halo;
      v.scene.add(group);
    }

    attachThreeInputHandlers(v) {
      const dom = v.renderer?.domElement; if (!dom || !this.raycaster) return;
      const handlePointer = (clientX, clientY) => {
        const rect = dom.getBoundingClientRect();
        this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, v.camera);
        const intersects = this.raycaster.intersectObjects([this.core, this.halo], true);
        if (intersects.length) this.openPanel();
      };
      this.clickHandler = (e) => handlePointer(e.clientX, e.clientY);
      this.touchHandler = (e) => { if (e.changedTouches?.length) { const t = e.changedTouches[0]; handlePointer(t.clientX, t.clientY); } };
      dom.addEventListener('click', this.clickHandler, { passive: true });
      dom.addEventListener('touchend', this.touchHandler, { passive: true });
    }

    startThreeAnimationLoop() {
      const startTime = performance.now();
      const animate = () => {
        if (this.disposed) return;
        this.animId = requestAnimationFrame(animate);
        const t = (performance.now() - startTime) / 1000;
        const pulse = 1.0 + 0.12 * Math.sin(t * CONFIG.pulseSpeed * 2.0);
        const glow = 0.35 + 0.20 * (0.5 + 0.5 * Math.sin(t * CONFIG.pulseSpeed * 2.5));
        if (this.halo?.material) { this.halo.scale.setScalar(pulse); this.halo.material.opacity = glow; }
        if (this.core) { this.core.scale.setScalar(0.92 + 0.06 * Math.sin(t * CONFIG.pulseSpeed * 1.6)); this.core.rotation.y += 0.01; }
      };
      animate();
    }

    // =================== model-viewer overlay mode ===================
    createModelViewerHotspot(mv) {
      const btn = document.createElement('button');
      btn.className = 'ai-mv-hotspot';
      btn.setAttribute('slot', 'hotspot-ai-insights');
      // Start safe; we'll place on first interaction
      btn.setAttribute('data-position', (CONFIG.mvHotspotPosition || '0 0 0'));
      btn.setAttribute('data-normal', (CONFIG.mvHotspotNormal || '0 1 0'));
      btn.title = 'AI Insights';
      // Hide until first valid placement to avoid "floating in the sky"
      btn.style.visibility = 'hidden';

      // Clicking the hotspot opens the panel (but does not reposition)
      btn.addEventListener('click', (e) => { e.stopPropagation(); this.openPanel(); });

      mv.appendChild(btn);
      this.mvHotspotEl = btn;

      // Helper: compute hit on model surface and place hotspot there
      const positionFromEvent = (ev) => {
        const rect = mv.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;
        const hit = mv.positionAndNormalFromPoint(x, y);
        if (!hit) return false;
        const { position, normal } = hit;
        btn.setAttribute('data-position', `${position.x} ${position.y} ${position.z}`);
        btn.setAttribute('data-normal', `${normal.x} ${normal.y} ${normal.z}`);
        btn.style.visibility = 'visible';
        return true;
      };

      // Click anywhere on the model to move hotspot to that point
      mv.addEventListener('click', (ev) => {
        if (ev.target === btn) return; // hotspot click handled above
        positionFromEvent(ev);
      });

      // Optional: drag-to-move while pointer is down (not starting on hotspot)
      let dragging = false;
      mv.addEventListener('pointerdown', (ev) => {
        if (ev.target === btn) return; // don't start drag when pressing hotspot
        dragging = true;
        if (mv.setPointerCapture) {
          try { mv.setPointerCapture(ev.pointerId); } catch {}
        }
        positionFromEvent(ev);
      });
      mv.addEventListener('pointermove', (ev) => {
        if (!dragging) return;
        positionFromEvent(ev);
      });
      mv.addEventListener('pointerup', (ev) => {
        dragging = false;
        if (mv.releasePointerCapture) {
          try { mv.releasePointerCapture(ev.pointerId); } catch {}
        }
      });
    }

    // =================== Shared Panel ===================
    buildPanel() {
      if (this.panelEl) return this.panelEl;
      const panel = document.createElement('aside');
      panel.className = 'ai-insights-panel';
      panel.setAttribute('aria-label', 'AI Insights');
      panel.innerHTML = `
        <div class="ai-panel-header">
          <h3 class="ai-panel-title">AI Insights</h3>
          <button class="ai-panel-close" title="Close" aria-label="Close">×</button>
        </div>
        <div class="ai-image-wrap">
          <img class="ai-image" alt="Detail texture" src="${CONFIG.placeholderImage}" />
        </div>
        <div class="ai-content">
          <div class="ai-card"><div class="ai-label">Technique</div><div id="ai-technique" class="ai-value ai-loading">Loading...</div></div>
          <div class="ai-card"><div class="ai-label">Material</div><div id="ai-material" class="ai-value ai-loading">Loading...</div></div>
          <div class="ai-card"><div class="ai-label">Timeline</div><div id="ai-timeline" class="ai-value ai-loading">Loading...</div></div>
          <div class="ai-card"><div class="ai-label">Future</div><div id="ai-future" class="ai-value ai-loading">Loading...</div></div>
        </div>
      `;
      const closeBtn = panel.querySelector('.ai-panel-close');
      closeBtn.addEventListener('click', () => this.closePanel());
      document.body.appendChild(panel);
      this.panelEl = panel;
      return panel;
    }

    async openPanel() {
      const panel = this.buildPanel();
      requestAnimationFrame(() => panel.classList.add('visible'));
      try { const data = await this.fetchInsights(); this.renderInsights(data); }
      catch (err) { this.renderError(err); }
    }

    closePanel() { if (this.panelEl) this.panelEl.classList.remove('visible'); }

    async fetchInsights() {
      const res = await fetch(CONFIG.fetchUrl, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to fetch insights (${res.status})`);
      return await res.json();
    }

    renderInsights(data) {
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) { el.textContent = val || '—'; el.classList.remove('ai-loading'); } };
      setVal('ai-technique', data.technique);
      setVal('ai-material', data.material);
      setVal('ai-timeline', data.timeline);
      setVal('ai-future', data.future);
    }

    renderError(err) {
      ['ai-technique','ai-material','ai-timeline','ai-future'].forEach(id => {
        const el = document.getElementById(id); if (el) { el.textContent = 'Unable to load'; el.classList.remove('ai-loading'); }
      });
      console.error('AI Insights fetch error:', err);
    }

    dispose(v) {
      this.disposed = true;
      if (this.animId) cancelAnimationFrame(this.animId);
      const dom = v?.renderer?.domElement;
      if (dom && this.clickHandler) dom.removeEventListener('click', this.clickHandler);
      if (dom && this.touchHandler) dom.removeEventListener('touchend', this.touchHandler);
      if (this.group && v?.scene) v.scene.remove(this.group);
      if (this.mv && this.mvHotspotEl) this.mv.removeChild(this.mvHotspotEl);
      this.group = this.core = this.halo = this.mvHotspotEl = null;
    }
  }

  try { new AIInsightsHotspot(); } catch (e) { console.error('AI Insights init failed', e); }
})();