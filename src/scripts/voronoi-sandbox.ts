import { computeVoronoiCell } from './hero-voronoi';

interface Pt {
  x: number;
  y: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cleanupSandbox: (() => void) | null = null;

function mountVoronoiSandbox() {
  if (cleanupSandbox) {
    cleanupSandbox();
    cleanupSandbox = null;
  }

  const root = document.querySelector<HTMLElement>('#voronoi-sandbox');
  const canvas = document.querySelector<HTMLCanvasElement>('#voronoi-demo-canvas');
  if (!root || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const readoutEl = root.querySelector<HTMLElement>('#voronoi-readout');
  const countBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-site-count]')];
  const linksBtn = root.querySelector<HTMLButtonElement>('#voronoi-toggle-links');
  const bottleneckBtn = root.querySelector<HTMLButtonElement>('#voronoi-toggle-worst');
  const solveBtn = root.querySelector<HTMLButtonElement>('#voronoi-solve');
  const resetBtn = root.querySelector<HTMLButtonElement>('#voronoi-reset');

  let w = 1;
  let h = 1;
  let dpr = 1;
  let baseCount = 16;
  let showLinks = true;
  let showWorst = true;
  let seedCounter = 1;

  let baseNorm: Pt[] = [];
  let demandNorm: Pt[] = [];
  let pinnedNorm: Pt[] = [];

  let candX = 0;
  let candY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasPlaced = false;
  let frame = 0;
  let pointerInside = false;
  let downX = 0;
  let downY = 0;

  function generateLayout() {
    const rand = mulberry32(7666 + baseCount * 101 + seedCounter * 17);
    baseNorm = [];
    demandNorm = [];
    pinnedNorm = [];

    const cols = baseCount <= 10 ? 4 : baseCount <= 16 ? 5 : 6;
    const rows = Math.ceil(baseCount / cols);
    for (let i = 0; i < baseCount; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      baseNorm.push({
        x: (c + 0.18 + rand() * 0.64) / cols,
        y: (r + 0.18 + rand() * 0.64) / rows
      });
    }

    const dCount = 72;
    for (let i = 0; i < dCount; i++) {
      demandNorm.push({
        x: 0.05 + rand() * 0.9,
        y: 0.08 + rand() * 0.84
      });
    }
  }

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!hasPlaced) {
      candX = w * 0.56;
      candY = h * 0.52;
      targetX = candX;
      targetY = candY;
      hasPlaced = true;
    } else {
      candX = Math.max(12, Math.min(w - 12, candX));
      candY = Math.max(12, Math.min(h - 12, candY));
      targetX = Math.max(12, Math.min(w - 12, targetX));
      targetY = Math.max(12, Math.min(h - 12, targetY));
    }
    draw(false);
  }

  function getSitesAndDemands(): { sites: Pt[]; demands: Pt[]; candIdx: number } {
    const sites: Pt[] = [];
    for (let i = 0; i < baseNorm.length; i++) {
      sites.push({ x: baseNorm[i].x * w, y: baseNorm[i].y * h });
    }
    for (let i = 0; i < pinnedNorm.length; i++) {
      sites.push({ x: pinnedNorm[i].x * w, y: pinnedNorm[i].y * h });
    }
    const candIdx = sites.length;
    sites.push({ x: candX, y: candY });

    const demands: Pt[] = demandNorm.map(d => ({ x: d.x * w, y: d.y * h }));
    return { sites, demands, candIdx };
  }

  function solveMinimax() {
    const fixed: Pt[] = [
      ...baseNorm.map(p => ({ x: p.x * w, y: p.y * h })),
      ...pinnedNorm.map(p => ({ x: p.x * w, y: p.y * h }))
    ];
    const demands: Pt[] = demandNorm.map(d => ({ x: d.x * w, y: d.y * h }));

    // Precompute each demand's nearest existing facility distance squared
    const fixedMinSq = demands.map(d => {
      let best = Infinity;
      for (let i = 0; i < fixed.length; i++) {
        const dx = d.x - fixed[i].x;
        const dy = d.y - fixed[i].y;
        const sq = dx * dx + dy * dy;
        if (sq < best) best = sq;
      }
      return best;
    });

    // Coarse-to-fine grid search for the global minimax candidate position
    let bestX = candX;
    let bestY = candY;
    let bestWorstSq = Infinity;

    const evalPoint = (cx: number, cy: number): number => {
      let worst = 0;
      for (let i = 0; i < demands.length; i++) {
        const dx = demands[i].x - cx;
        const dy = demands[i].y - cy;
        const dSq = Math.min(fixedMinSq[i], dx * dx + dy * dy);
        if (dSq > worst) worst = dSq;
      }
      return worst;
    };

    const gx = 24;
    const gy = 16;
    for (let ix = 1; ix < gx; ix++) {
      const cx = (ix / gx) * w;
      for (let iy = 1; iy < gy; iy++) {
        const cy = (iy / gy) * h;
        const score = evalPoint(cx, cy);
        if (score < bestWorstSq) {
          bestWorstSq = score;
          bestX = cx;
          bestY = cy;
        }
      }
    }

    // Fine local refinement around the winning coarse cell
    const stepX = w / gx;
    const stepY = h / gy;
    for (let dx = -stepX; dx <= stepX; dx += stepX / 5) {
      for (let dy = -stepY; dy <= stepY; dy += stepY / 5) {
        const cx = Math.max(12, Math.min(w - 12, bestX + dx));
        const cy = Math.max(12, Math.min(h - 12, bestY + dy));
        const score = evalPoint(cx, cy);
        if (score < bestWorstSq) {
          bestWorstSq = score;
          bestX = cx;
          bestY = cy;
        }
      }
    }

    pointerInside = false;
    targetX = bestX;
    targetY = bestY;
  }

  function syncUi() {
    countBtns.forEach(btn => {
      const active = Number(btn.dataset.siteCount) === baseCount;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (linksBtn) {
      linksBtn.classList.toggle('active', showLinks);
      linksBtn.setAttribute('aria-pressed', String(showLinks));
    }
    if (bottleneckBtn) {
      bottleneckBtn.classList.toggle('active', showWorst);
      bottleneckBtn.setAttribute('aria-pressed', String(showWorst));
    }
  }

  function draw(scheduleNext = true) {
    candX += (targetX - candX) * (pointerInside ? 0.28 : 0.12);
    candY += (targetY - candY) * (pointerInside ? 0.28 : 0.12);

    const { sites, demands, candIdx } = getSitesAndDemands();

    ctx!.fillStyle = '#151515';
    ctx!.fillRect(0, 0, w, h);

    // 1. Existing Voronoi cells
    ctx!.lineWidth = 1;
    ctx!.strokeStyle = 'rgba(233, 232, 226, 0.17)';
    ctx!.beginPath();
    for (let i = 0; i < candIdx; i++) {
      const poly = computeVoronoiCell(i, sites, w, h);
      if (poly.length < 3) continue;
      ctx!.moveTo(poly[0].x, poly[0].y);
      for (let k = 1; k < poly.length; k++) ctx!.lineTo(poly[k].x, poly[k].y);
      ctx!.closePath();
    }
    ctx!.stroke();

    // 2. Candidate Voronoi cell highlight
    const candPoly = computeVoronoiCell(candIdx, sites, w, h);
    if (candPoly.length >= 3) {
      ctx!.beginPath();
      ctx!.moveTo(candPoly[0].x, candPoly[0].y);
      for (let k = 1; k < candPoly.length; k++) ctx!.lineTo(candPoly[k].x, candPoly[k].y);
      ctx!.closePath();
      ctx!.fillStyle = 'rgba(243, 107, 64, 0.11)';
      ctx!.fill();
      ctx!.lineWidth = 1.4;
      ctx!.strokeStyle = 'rgba(243, 107, 64, 0.82)';
      ctx!.stroke();
    }

    // 3. Nearest-facility assignment & global minimax worst-case link
    let worstDistSq = -1;
    let worstDemand = 0;
    let worstSite = 0;
    let captured = 0;

    if (showLinks) {
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = 'rgba(243, 107, 64, 0.36)';
      ctx!.beginPath();
    }

    for (let d = 0; d < demands.length; d++) {
      const dn = demands[d];
      let bestIdx = 0;
      let bestSq = Infinity;
      for (let s = 0; s < sites.length; s++) {
        const dx = dn.x - sites[s].x;
        const dy = dn.y - sites[s].y;
        const sq = dx * dx + dy * dy;
        if (sq < bestSq) {
          bestSq = sq;
          bestIdx = s;
        }
      }
      if (bestSq > worstDistSq) {
        worstDistSq = bestSq;
        worstDemand = d;
        worstSite = bestIdx;
      }
      if (bestIdx === candIdx) {
        captured++;
        if (showLinks) {
          ctx!.moveTo(candX, candY);
          ctx!.lineTo(dn.x, dn.y);
        }
      }
    }
    if (showLinks) ctx!.stroke();

    // 4. Demand dots
    ctx!.fillStyle = 'rgba(233, 232, 226, 0.32)';
    ctx!.beginPath();
    for (let d = 0; d < demands.length; d++) {
      ctx!.moveTo(demands[d].x + 1.8, demands[d].y);
      ctx!.arc(demands[d].x, demands[d].y, 1.8, 0, Math.PI * 2);
    }
    ctx!.fill();

    // 5. Worst-case minimax bottleneck line + radius
    if (showWorst && worstDistSq > 0) {
      const wd = demands[worstDemand];
      const ws = sites[worstSite];
      ctx!.save();
      ctx!.setLineDash([4, 4]);
      ctx!.lineWidth = 1.25;
      ctx!.strokeStyle = 'rgba(233, 232, 226, 0.62)';
      ctx!.beginPath();
      ctx!.moveTo(ws.x, ws.y);
      ctx!.lineTo(wd.x, wd.y);
      ctx!.stroke();
      ctx!.restore();

      ctx!.strokeStyle = 'rgba(233, 232, 226, 0.8)';
      ctx!.lineWidth = 1.2;
      ctx!.beginPath();
      ctx!.arc(wd.x, wd.y, 5.5, 0, Math.PI * 2);
      ctx!.stroke();
    }

    // 6. Baseline facilities (ivory squares) & user-pinned facilities (outlined diamonds)
    ctx!.fillStyle = 'rgba(233, 232, 226, 0.65)';
    for (let i = 0; i < baseNorm.length; i++) {
      const s = sites[i];
      ctx!.fillRect(s.x - 2.5, s.y - 2.5, 5, 5);
    }
    for (let i = 0; i < pinnedNorm.length; i++) {
      const s = sites[baseNorm.length + i];
      ctx!.fillStyle = '#e9e8e2';
      ctx!.strokeStyle = '#f36b40';
      ctx!.lineWidth = 1.4;
      ctx!.beginPath();
      ctx!.arc(s.x, s.y, 4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.stroke();
    }

    // 7. Live orange candidate facility crosshair
    ctx!.strokeStyle = '#f36b40';
    ctx!.lineWidth = 1.4;
    ctx!.beginPath();
    ctx!.arc(candX, candY, 10, 0, Math.PI * 2);
    ctx!.moveTo(candX - 15, candY);
    ctx!.lineTo(candX - 5, candY);
    ctx!.moveTo(candX + 5, candY);
    ctx!.lineTo(candX + 15, candY);
    ctx!.moveTo(candX, candY - 15);
    ctx!.lineTo(candX, candY - 5);
    ctx!.moveTo(candX, candY + 5);
    ctx!.lineTo(candX, candY + 15);
    ctx!.stroke();

    ctx!.fillStyle = '#f36b40';
    ctx!.beginPath();
    ctx!.arc(candX, candY, 3.6, 0, Math.PI * 2);
    ctx!.fill();

    if (readoutEl) {
      const maxKm = ((Math.sqrt(worstDistSq) / Math.max(Math.min(w, h), 1)) * 18).toFixed(1);
      const pinnedLabel = pinnedNorm.length ? ` · +${pinnedNorm.length} pinned` : '';
      const nodeWord = captured === 1 ? 'node' : 'nodes';
      readoutEl.textContent = `${sites.length} facilities${pinnedLabel} · ${captured} ${nodeWord} captured · worst distance ${maxKm} km`;
    }

    if (scheduleNext) {
      frame = requestAnimationFrame(() => draw(true));
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas!.getBoundingClientRect();
    pointerInside = true;
    targetX = Math.max(12, Math.min(w - 12, e.clientX - rect.left));
    targetY = Math.max(12, Math.min(h - 12, e.clientY - rect.top));
  };

  const onPointerDown = (e: PointerEvent) => {
    const rect = canvas!.getBoundingClientRect();
    downX = e.clientX - rect.left;
    downY = e.clientY - rect.top;
    pointerInside = true;
    targetX = Math.max(12, Math.min(w - 12, downX));
    targetY = Math.max(12, Math.min(h - 12, downY));
  };

  const onPointerUp = (e: PointerEvent) => {
    const rect = canvas!.getBoundingClientRect();
    const ux = e.clientX - rect.left;
    const uy = e.clientY - rect.top;
    // Tap/click without dragging pins a new permanent facility (up to 8 extra)
    if (Math.hypot(ux - downX, uy - downY) < 8 && pinnedNorm.length < 8) {
      pinnedNorm.push({
        x: Math.max(0.03, Math.min(0.97, ux / Math.max(w, 1))),
        y: Math.max(0.05, Math.min(0.95, uy / Math.max(h, 1)))
      });
    }
  };

  const onPointerLeave = () => {
    pointerInside = false;
  };

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  canvas.addEventListener('pointerup', onPointerUp, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });

  countBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      baseCount = Number(btn.dataset.siteCount ?? 16);
      generateLayout();
      syncUi();
    });
  });

  linksBtn?.addEventListener('click', () => {
    showLinks = !showLinks;
    syncUi();
  });

  bottleneckBtn?.addEventListener('click', () => {
    showWorst = !showWorst;
    syncUi();
  });

  solveBtn?.addEventListener('click', solveMinimax);

  resetBtn?.addEventListener('click', () => {
    seedCounter++;
    generateLayout();
    syncUi();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  generateLayout();
  resize();
  syncUi();
  frame = requestAnimationFrame(() => draw(true));

  cleanupSandbox = () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
  };
}

document.addEventListener('astro:page-load', mountVoronoiSandbox);
document.addEventListener('astro:before-swap', () => {
  if (cleanupSandbox) {
    cleanupSandbox();
    cleanupSandbox = null;
  }
});
mountVoronoiSandbox();
