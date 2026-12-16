interface Point {
  x: number;
  y: number;
}

interface FacilitySeed {
  bx: number;
  by: number;
  ampX: number;
  ampY: number;
  freqX: number;
  freqY: number;
  phase: number;
  x: number;
  y: number;
}

interface DemandNode {
  rx: number;
  ry: number;
  x: number;
  y: number;
}

// Deterministic pseudo-random helper so layout is balanced and reproducible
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

// Exact Sutherland-Hodgman half-plane clip for Voronoi cell around site `p` against neighbor `q`
export function clipCell(poly: Point[], px: number, py: number, qx: number, qy: number): Point[] {
  const mx = (px + qx) * 0.5;
  const my = (py + qy) * 0.5;
  const nx = qx - px;
  const ny = qy - py;
  const out: Point[] = [];
  const len = poly.length;
  if (len === 0) return out;

  let prev = poly[len - 1];
  let prevDot = (prev.x - mx) * nx + (prev.y - my) * ny;
  let prevIn = prevDot <= 0;

  for (let i = 0; i < len; i++) {
    const curr = poly[i];
    const currDot = (curr.x - mx) * nx + (curr.y - my) * ny;
    const currIn = currDot <= 0;

    if (currIn !== prevIn) {
      const denom = prevDot - currDot;
      if (Math.abs(denom) > 1e-9) {
        const t = prevDot / denom;
        out.push({
          x: prev.x + (curr.x - prev.x) * t,
          y: prev.y + (curr.y - prev.y) * t
        });
      }
    }
    if (currIn) out.push(curr);
    prev = curr;
    prevDot = currDot;
    prevIn = currIn;
  }
  return out;
}

export function computeVoronoiCell(
  siteIdx: number,
  sites: ReadonlyArray<Point>,
  width: number,
  height: number,
  pad = 2
): Point[] {
  let poly: Point[] = [
    { x: -pad, y: -pad },
    { x: width + pad, y: -pad },
    { x: width + pad, y: height + pad },
    { x: -pad, y: height + pad }
  ];
  const p = sites[siteIdx];
  for (let i = 0; i < sites.length; i++) {
    if (i === siteIdx) continue;
    const q = sites[i];
    if (Math.abs(p.x - q.x) < 1e-4 && Math.abs(p.y - q.y) < 1e-4) continue;
    poly = clipCell(poly, p.x, p.y, q.x, q.y);
    if (poly.length < 3) break;
  }
  return poly;
}

function buildSeeds(narrow: boolean): { facilities: FacilitySeed[]; demands: DemandNode[] } {
  const rand = mulberry32(narrow ? 4419 : 7666);
  const facilities: FacilitySeed[] = [];
  const demands: DemandNode[] = [];

  // Hand-tuned Poisson-like grid with lighter density under the top-left title
  const cols = narrow ? 3 : 5;
  const rows = narrow ? 4 : 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Keep top-left corner clean behind "IBRAHIM"
      if (!narrow && r === 0 && c === 0) continue;
      if (narrow && r === 0 && c === 0) continue;
      const bx = (c + 0.25 + rand() * 0.5) / cols;
      const by = (narrow ? 0.16 : 0.08) + ((r + 0.2 + rand() * 0.6) / rows) * (narrow ? 0.8 : 0.86);
      facilities.push({
        bx,
        by,
        ampX: (0.012 + rand() * 0.018) * (narrow ? 0.85 : 1),
        ampY: (0.014 + rand() * 0.02) * (narrow ? 0.85 : 1),
        freqX: 0.22 + rand() * 0.26,
        freqY: 0.19 + rand() * 0.24,
        phase: rand() * Math.PI * 2,
        x: 0,
        y: 0
      });
    }
  }

  // Settlement / demand nodes distributed across the field (biased toward active area)
  const demandCount = narrow ? 30 : 54;
  for (let i = 0; i < demandCount; i++) {
    const rx = 0.05 + rand() * 0.9;
    const ry = (narrow ? 0.28 : 0.14) + rand() * (narrow ? 0.66 : 0.8);
    demands.push({ rx, ry, x: 0, y: 0 });
  }

  return { facilities, demands };
}

export function initHeroVoronoi(onFrameTick?: () => void): () => void {
  const canvas = document.querySelector<HTMLCanvasElement>('#field');
  const hero = document.querySelector<HTMLElement>('.hero');
  const readout = document.querySelector<HTMLElement>('#hero-voronoi-readout');
  if (!canvas || !hero) return () => {};

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  let dpr = 1;
  let heroLeft = 0;
  let heroTop = 0;
  let scrollDirty = true;
  let narrow = innerWidth < 700;
  let visible = true;
  let clock = 0;
  let previousTime = 0;
  let frame = 0;
  let destroyed = false;

  let pointerActive = false;
  let targetX = 0;
  let targetY = 0;
  let candX = 0;
  let candY = 0;
  let releaseTimer: number | undefined;
  let lastReadoutAt = 0;

  let { facilities, demands } = buildSeeds(narrow);

  function updateCoords() {
    for (let i = 0; i < demands.length; i++) {
      demands[i].x = demands[i].rx * w;
      demands[i].y = demands[i].ry * h;
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    heroLeft = rect.left;
    heroTop = rect.top;
    scrollDirty = false;

    const nextNarrow = w < 700;
    if (nextNarrow !== narrow) {
      narrow = nextNarrow;
      ({ facilities, demands } = buildSeeds(narrow));
    }

    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas!.width = Math.max(1, Math.round(w * dpr));
    canvas!.height = Math.max(1, Math.round(h * dpr));
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!candX && !candY) {
      candX = w * (narrow ? 0.56 : 0.68);
      candY = h * (narrow ? 0.66 : 0.58);
      targetX = candX;
      targetY = candY;
    }

    updateCoords();
    requestScene();
  }

  function drawFrame(nowMs: number) {
    if (!w || !h) return;

    // Gentle autonomous facility exploration when idle; direct tracking on pointer/touch
    if (!pointerActive) {
      const autoCx = w * (narrow ? 0.52 : 0.66);
      const autoCy = h * (narrow ? 0.66 : 0.58);
      targetX = autoCx + Math.cos(clock * 0.38) * w * (narrow ? 0.24 : 0.17) + Math.sin(clock * 0.21) * w * 0.05;
      targetY = autoCy + Math.sin(clock * 0.46) * h * (narrow ? 0.15 : 0.18);
    }

    const lerp = pointerActive ? 0.22 : 0.045;
    candX += (targetX - candX) * lerp;
    candY += (targetY - candY) * lerp;

    const scrollShift = Math.min(1, Math.max(0, scrollY / Math.max(h, 1))) * (narrow ? 14 : 26);

    const allSites: Point[] = new Array(facilities.length + 1);
    for (let i = 0; i < facilities.length; i++) {
      const f = facilities[i];
      f.x = (f.bx + Math.sin(clock * f.freqX + f.phase) * f.ampX) * w;
      f.y = (f.by + Math.cos(clock * f.freqY + f.phase * 1.3) * f.ampY) * h - scrollShift * (0.4 + f.by * 0.6);
      allSites[i] = f;
    }
    const candIdx = facilities.length;
    allSites[candIdx] = { x: candX, y: candY };

    ctx!.clearRect(0, 0, w, h);

    // 1. Subtle Voronoi cell hairlines for existing facilities
    ctx!.lineWidth = 1;
    ctx!.strokeStyle = 'rgba(233, 232, 226, 0.135)';
    ctx!.beginPath();
    for (let i = 0; i < facilities.length; i++) {
      const poly = computeVoronoiCell(i, allSites, w, h);
      if (poly.length < 3) continue;
      ctx!.moveTo(poly[0].x, poly[0].y);
      for (let k = 1; k < poly.length; k++) ctx!.lineTo(poly[k].x, poly[k].y);
      ctx!.closePath();
    }
    ctx!.stroke();

    // 2. Active candidate facility Voronoi coverage polygon
    const candPoly = computeVoronoiCell(candIdx, allSites, w, h);
    if (candPoly.length >= 3) {
      ctx!.beginPath();
      ctx!.moveTo(candPoly[0].x, candPoly[0].y);
      for (let k = 1; k < candPoly.length; k++) ctx!.lineTo(candPoly[k].x, candPoly[k].y);
      ctx!.closePath();
      ctx!.fillStyle = 'rgba(243, 107, 64, 0.075)';
      ctx!.fill();
      ctx!.lineWidth = 1.25;
      ctx!.strokeStyle = 'rgba(243, 107, 64, 0.68)';
      ctx!.stroke();
    }

    // 3. Assign demand settlements to nearest facility & find worst-case (minimax) distance
    let worstDistSq = -1;
    let worstDemandIdx = 0;
    let worstSiteIdx = 0;
    let capturedCount = 0;

    ctx!.lineWidth = 1;
    ctx!.strokeStyle = 'rgba(243, 107, 64, 0.34)';
    ctx!.beginPath();

    for (let d = 0; d < demands.length; d++) {
      const dn = demands[d];
      let bestIdx = 0;
      let bestDistSq = Infinity;
      for (let s = 0; s < allSites.length; s++) {
        const dx = dn.x - allSites[s].x;
        const dy = dn.y - allSites[s].y;
        const distSq = dx * dx + dy * dy;
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestIdx = s;
        }
      }
      if (bestDistSq > worstDistSq) {
        worstDistSq = bestDistSq;
        worstDemandIdx = d;
        worstSiteIdx = bestIdx;
      }
      if (bestIdx === candIdx) {
        capturedCount++;
        ctx!.moveTo(candX, candY);
        ctx!.lineTo(dn.x, dn.y);
      }
    }
    ctx!.stroke();

    // 4. Demand settlement markers (tiny architectural dots)
    ctx!.fillStyle = 'rgba(233, 232, 226, 0.24)';
    ctx!.beginPath();
    for (let d = 0; d < demands.length; d++) {
      const dn = demands[d];
      ctx!.moveTo(dn.x + 1.5, dn.y);
      ctx!.arc(dn.x, dn.y, 1.5, 0, Math.PI * 2);
    }
    ctx!.fill();

    // 5. Highlight the global minimax worst-case link with a crisp dashed line + ring
    if (worstDistSq > 0) {
      const wd = demands[worstDemandIdx];
      const ws = allSites[worstSiteIdx];
      ctx!.save();
      ctx!.setLineDash([4, 4]);
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = 'rgba(233, 232, 226, 0.42)';
      ctx!.beginPath();
      ctx!.moveTo(ws.x, ws.y);
      ctx!.lineTo(wd.x, wd.y);
      ctx!.stroke();
      ctx!.restore();

      ctx!.strokeStyle = 'rgba(233, 232, 226, 0.55)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.arc(wd.x, wd.y, 4.5, 0, Math.PI * 2);
      ctx!.stroke();
    }

    // 6. Existing facility nodes (crisp small squares/crosshairs)
    ctx!.fillStyle = 'rgba(233, 232, 226, 0.52)';
    for (let i = 0; i < facilities.length; i++) {
      const f = facilities[i];
      ctx!.fillRect(f.x - 2, f.y - 2, 4, 4);
    }

    // 7. Interactive candidate facility node (accent orange crosshair + solid center)
    ctx!.strokeStyle = 'rgba(243, 107, 64, 0.85)';
    ctx!.lineWidth = 1.25;
    ctx!.beginPath();
    ctx!.arc(candX, candY, 9, 0, Math.PI * 2);
    ctx!.moveTo(candX - 14, candY);
    ctx!.lineTo(candX - 5, candY);
    ctx!.moveTo(candX + 5, candY);
    ctx!.lineTo(candX + 14, candY);
    ctx!.moveTo(candX, candY - 14);
    ctx!.lineTo(candX, candY - 5);
    ctx!.moveTo(candX, candY + 5);
    ctx!.lineTo(candX, candY + 14);
    ctx!.stroke();

    ctx!.fillStyle = '#f36b40';
    ctx!.beginPath();
    ctx!.arc(candX, candY, 3.4, 0, Math.PI * 2);
    ctx!.fill();

    // Update subtle telemetry readout at ~6 Hz to avoid unnecessary DOM churn
    if (readout && nowMs - lastReadoutAt > 160) {
      lastReadoutAt = nowMs;
      const maxKm = ((Math.sqrt(worstDistSq) / Math.max(Math.min(w, h), 1)) * 18).toFixed(1);
      const nodeWord = capturedCount === 1 ? 'NODE' : 'NODES';
      readout.textContent = `VORONOI SITE SOLVER · ${capturedCount} ${nodeWord} SERVED · MAX DIST ${maxKm} KM`;
    }
  }

  function render(time: number, once = false) {
    if (destroyed) return;
    if (!once) frame = 0;
    const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    clock += dt;

    if (scrollDirty) {
      const rect = canvas!.getBoundingClientRect();
      heroLeft = rect.left;
      heroTop = rect.top;
      scrollDirty = false;
    }

    if (onFrameTick) onFrameTick();
    if (visible) drawFrame(time);
    if (!once && !document.hidden && visible) {
      frame = requestAnimationFrame(t => render(t, false));
    }
  }

  function requestScene() {
    if (destroyed) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    render(performance.now(), true);
    if (!document.hidden && visible) {
      frame = requestAnimationFrame(t => render(t, false));
    }
  }

  const onScrollFlag = () => {
    scrollDirty = true;
  };

  function engageAt(clientX: number, clientY: number, snap = false) {
    clearTimeout(releaseTimer);
    targetX = Math.max(12, Math.min(w - 12, clientX - heroLeft));
    targetY = Math.max(12, Math.min(h - 12, clientY - heroTop));
    if (snap) {
      candX = targetX;
      candY = targetY;
    }
    pointerActive = true;
    if (!frame && !document.hidden && visible) requestScene();
  }

  function releaseLater(ms: number) {
    clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(() => {
      pointerActive = false;
    }, ms);
  }

  const onPointerMove = (e: PointerEvent) => engageAt(e.clientX, e.clientY, false);
  const onPointerDown = (e: PointerEvent) => engageAt(e.clientX, e.clientY, true);
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') releaseLater(2200);
  };
  const onPointerLeave = () => {
    pointerActive = false;
  };
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) engageAt(t.clientX, t.clientY, true);
  };
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) engageAt(t.clientX, t.clientY, false);
  };
  const onTouchEnd = () => releaseLater(2200);

  addEventListener('scroll', onScrollFlag, { passive: true });
  hero.addEventListener('pointermove', onPointerMove, { passive: true });
  hero.addEventListener('pointerdown', onPointerDown, { passive: true });
  hero.addEventListener('pointerup', onPointerUp, { passive: true });
  hero.addEventListener('pointerleave', onPointerLeave, { passive: true });
  hero.addEventListener('touchstart', onTouchStart, { passive: true });
  hero.addEventListener('touchmove', onTouchMove, { passive: true });
  hero.addEventListener('touchend', onTouchEnd, { passive: true });
  hero.addEventListener('touchcancel', onTouchEnd, { passive: true });

  const heroObserver = new IntersectionObserver(
    entries => {
      visible = entries[0].isIntersecting;
      requestScene();
    },
    { rootMargin: '60px' }
  );
  heroObserver.observe(hero);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);

  document.addEventListener('visibilitychange', requestScene);
  resize();

  return () => {
    destroyed = true;
    if (frame) cancelAnimationFrame(frame);
    clearTimeout(releaseTimer);
    removeEventListener('scroll', onScrollFlag);
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerdown', onPointerDown);
    hero.removeEventListener('pointerup', onPointerUp);
    hero.removeEventListener('pointerleave', onPointerLeave);
    hero.removeEventListener('touchstart', onTouchStart);
    hero.removeEventListener('touchmove', onTouchMove);
    hero.removeEventListener('touchend', onTouchEnd);
    hero.removeEventListener('touchcancel', onTouchEnd);
    document.removeEventListener('visibilitychange', requestScene);
    heroObserver.disconnect();
    resizeObserver.disconnect();
  };
}
