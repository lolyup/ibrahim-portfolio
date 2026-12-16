import { corpusData, type DramaRecord } from '../data/drama-corpus';
import { audioDemos, boxWordTimings } from '../data/audio-demos';

type MetricKey = 'femaleMinHr' | 'qcFemalePct' | 'marriageMinusEmp' | 'speechCoveragePct';
type AuditSource = 'model' | 'A' | 'B';

const dramas: DramaRecord[] = corpusData.dramas as unknown as DramaRecord[];
const eras = corpusData.eras;
const topics = corpusData.topics;

function mean(vals: number[]): number | null {
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function getDramaMetric(d: DramaRecord, key: string): number {
  if (key === 'femaleMinHr') return d.femaleMinHr;
  if (key === 'qcFemalePct') return d.qcFemalePct;
  if (key === 'speechCoveragePct') return d.speechCoveragePct;
  if (key === 'marriageMinusEmp') {
    return (d.topics['MARRIAGE_ARRANGEMENTS'] ?? 0) - (d.topics['EMPLOYMENT_WORKING_LIFE'] ?? 0);
  }
  return d.topics[key] ?? 0;
}

function formatMetric(val: number | null, key: string): string {
  if (val === null || Number.isNaN(val)) return '--';
  if (key === 'femaleMinHr') return `${val.toFixed(2)} min/hr`;
  if (key === 'marriageMinusEmp') {
    if (Math.abs(val) < 0.05) return 'Even';
    return val > 0 ? `+${val.toFixed(1)}% marriage` : `+${Math.abs(val).toFixed(1)}% work`;
  }
  return `${val.toFixed(2)}%`;
}

function formatShortVal(val: number | null, key: string): string {
  if (val === null || Number.isNaN(val)) return '--';
  if (key === 'femaleMinHr') return val.toFixed(2);
  if (key === 'marriageMinusEmp') return `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;
  return `${val.toFixed(1)}%`;
}

function initCorpusExplorer(): void {
  const root = document.getElementById('corpus-explorer-root');
  if (!root || root.dataset.bound === '1') return;
  root.dataset.bound = '1';

  // --- STATE ---
  const excluded = new Set<string>();
  let rosterMetric: MetricKey = 'qcFemalePct';
  let timelineMetric = 'qcFemalePct';
  let selectedDramaId = 'dhoop_kinare';
  let auditSource: AuditSource = 'model';
  let attrEraId = 4;
  let boxId: 'A' | 'B' = 'A';
  let boxStage = 0;

  // Compute immutable baselines per era for delta comparison
  const baselineByEra = new Map<string, number>();
  for (const key of ['femaleMinHr', 'qcFemalePct', 'marriageMinusEmp', 'speechCoveragePct'] as MetricKey[]) {
    for (const era of eras) {
      const m = mean(dramas.filter(d => d.era === era.id).map(d => getDramaMetric(d, key))) ?? 0;
      baselineByEra.set(`${key}:${era.id}`, m);
    }
  }

  // --- MODULE 1: ROSTER SENSITIVITY SANDBOX ---
  const eraCardsEl = document.getElementById('roster-era-cards')!;
  const rosterSvgEl = document.getElementById('roster-svg')!;
  const rosterGridEl = document.getElementById('roster-drama-grid')!;
  const rosterStatusEl = document.getElementById('roster-status')!;

  function renderRoster(): void {
    const active = dramas.filter(d => !excluded.has(d.id));
    rosterStatusEl.textContent =
      excluded.size === 0
        ? `Showing all ${dramas.length} dramas (baseline)`
        : `${active.length} of ${dramas.length} dramas active (${excluded.size} omitted)`;

    const eraStats = eras.map(era => {
      const list = active.filter(d => d.era === era.id);
      const val = mean(list.map(d => getDramaMetric(d, rosterMetric)));
      const base = baselineByEra.get(`${rosterMetric}:${era.id}`) ?? 0;
      return { era, count: list.length, total: dramas.filter(d => d.era === era.id).length, val, base };
    });

    eraCardsEl.innerHTML = eraStats
      .map(({ era, count, total, val, base }) => {
        const diff = val === null ? null : val - base;
        const hasDiff = diff !== null && Math.abs(diff) >= 0.015;
        const unit = rosterMetric === 'femaleMinHr' ? ' min/hr' : '%';
        const diffStr = hasDiff
          ? `<span class="corpus-delta ${diff! < 0 ? 'neg' : 'pos'}">${diff! >= 0 ? '+' : ''}${diff!.toFixed(2)}${unit} vs baseline</span>`
          : `<span class="corpus-delta neutral">Baseline (${total} titles)</span>`;
        return `
          <div class="corpus-era-stat" style="--era-color:${era.color}">
            <div class="corpus-era-head">
              <span class="corpus-era-dot"></span>
              <strong>${era.label}</strong>
              <span class="corpus-era-n">${count}/${total}</span>
            </div>
            <div class="corpus-era-val">${formatMetric(val, rosterMetric)}</div>
            ${diffStr}
          </div>
        `;
      })
      .join('');

    // Render SVG comparison bars (responsive viewBox so labels stay big & crisp on mobile)
    const isMob = window.innerWidth <= 640;
    const W = isMob ? 360 : 680;
    const H = isMob ? 240 : 225;
    const padL = isMob ? 42 : 54;
    const padR = isMob ? 12 : 20;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const fTick = isMob ? 12 : 11;
    const fVal = isMob ? 12.5 : 11.5;
    const fEra = isMob ? 11.5 : 11.5;

    const allVals = eraStats.flatMap(s => [s.base, s.val ?? s.base]);
    let yMin = rosterMetric === 'marriageMinusEmp' ? Math.min(-12, ...allVals) - 2 : 0;
    let yMax =
      rosterMetric === 'femaleMinHr'
        ? Math.max(15, ...allVals) + 1.5
        : rosterMetric === 'marriageMinusEmp'
          ? Math.max(12, ...allVals) + 2
          : Math.max(60, ...allVals) + 5;

    const toY = (v: number) => padT + ((yMax - v) / (yMax - yMin)) * plotH;
    const zeroY = toY(0);

    const ticks = rosterMetric === 'femaleMinHr' ? [0, 5, 10, 15] : rosterMetric === 'marriageMinusEmp' ? [-10, -5, 0, 5, 10] : [0, 20, 40, 60];
    const gridLines = ticks
      .filter(t => t >= yMin && t <= yMax)
      .map(t => {
        const y = toY(t);
        const isZero = t === 0;
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${isZero ? '#5d5d57' : '#d5d4cc'}" stroke-width="${isZero ? 1.2 : 1}" ${isZero ? '' : 'stroke-dasharray="3 3"'}/>
                <text x="${padL - 7}" y="${y + 4}" text-anchor="end" font-size="${fTick}" fill="#5d5d57">${t}${rosterMetric === 'femaleMinHr' ? '' : rosterMetric === 'marriageMinusEmp' ? '' : '%'}</text>`;
      })
      .join('');

    const slotW = plotW / eras.length;
    const bars = eraStats
      .map((s, i) => {
        const cx = padL + slotW * (i + 0.5);
        const bw = isMob ? Math.min(44, slotW * 0.52) : Math.min(54, slotW * 0.42);
        const baseTop = Math.min(toY(s.base), zeroY);
        const baseH = Math.max(2, Math.abs(toY(s.base) - zeroY));
        let activeBar = '';
        let label = '';
        if (s.val !== null) {
          const valY = toY(s.val);
          const top = Math.min(valY, zeroY);
          const bh = Math.max(2, Math.abs(valY - zeroY));
          activeBar = `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${bh}" rx="4" fill="${s.era.color}" opacity="0.92"/>`;
          const ly = s.val >= 0 ? top - 7 : top + bh + 14;
          label = `<text x="${cx}" y="${ly}" text-anchor="middle" font-size="${fVal}" font-weight="700" fill="#151515">${formatShortVal(s.val, rosterMetric)}</text>`;
        }
        const ghost = `<rect x="${cx - bw / 2 - 4}" y="${baseTop}" width="${bw + 8}" height="${baseH}" rx="4" fill="none" stroke="#151515" stroke-opacity="0.24" stroke-dasharray="3 2"/>`;
        return `${ghost}${activeBar}${label}
          <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="${fEra}" font-weight="600" fill="#151515">${isMob ? s.era.short : s.era.label}</text>`;
      })
      .join('');

    rosterSvgEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="corpus-chart-svg" role="img" aria-label="Era averages under active drama roster">${gridLines}${bars}</svg>`;

    // Render 44 clickable drama chips grouped by era
    rosterGridEl.innerHTML = eras
      .map(era => {
        const list = dramas.filter(d => d.era === era.id);
        const pills = list
          .map(d => {
            const isOut = excluded.has(d.id);
            const badges: string[] = [];
            if (d.moin) badges.push('Moin');
            if (d.units < 10) badges.push('<10u');
            if (d.coveragePct < 80) badges.push(`${Math.round(d.coveragePct)}%`);
            const tag = badges.length ? `<span class="drama-chip-tag">${badges.join(' · ')}</span>` : '';
            return `<button type="button" class="drama-chip ${isOut ? 'is-excluded' : ''}" data-toggle-drama="${d.id}" aria-pressed="${!isOut}">
              <span class="drama-chip-title">${d.title}</span>
              <span class="drama-chip-yr">${d.year}</span>
              ${tag}
            </button>`;
          })
          .join('');
        return `<div class="roster-era-col">
          <div class="roster-era-label" style="--era-color:${era.color}"><span class="corpus-era-dot"></span>${era.label}</div>
          <div class="roster-chip-list">${pills}</div>
        </div>`;
      })
      .join('');
  }

  root.querySelectorAll<HTMLButtonElement>('[data-roster-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.rosterPreset;
      excluded.clear();
      if (preset === 'no-moin') dramas.filter(d => d.moin).forEach(d => excluded.add(d.id));
      else if (preset === 'min-units') dramas.filter(d => d.units < 10).forEach(d => excluded.add(d.id));
      else if (preset === 'min-cov') dramas.filter(d => d.coveragePct < 80).forEach(d => excluded.add(d.id));
      root.querySelectorAll('[data-roster-preset]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderRoster();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-roster-metric]').forEach(btn => {
    btn.addEventListener('click', () => {
      rosterMetric = btn.dataset.rosterMetric as MetricKey;
      root.querySelectorAll('[data-roster-metric]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderRoster();
    });
  });

  rosterGridEl.addEventListener('click', ev => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-toggle-drama]');
    if (!btn) return;
    const id = btn.dataset.toggleDrama!;
    if (excluded.has(id)) excluded.delete(id);
    else excluded.add(id);
    root.querySelectorAll('[data-roster-preset]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    renderRoster();
  });

  // --- MODULE 2: 44-DRAMA TIMELINE SCATTER ---
  const timelineSvgEl = document.getElementById('timeline-svg')!;
  const dramaCardEl = document.getElementById('drama-inspector-card')!;
  const timelineSelectEl = document.getElementById('timeline-metric-select') as HTMLSelectElement;
  const dramaSelectEl = document.getElementById('timeline-drama-select') as HTMLSelectElement | null;

  function renderInspector(d: DramaRecord): void {
    const era = eras.find(e => e.id === d.era)!;
    const topTopics = topics
      .map(t => ({ label: t.label, val: d.topics[t.code] ?? 0 }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 4);
    const gap = (d.topics['MARRIAGE_ARRANGEMENTS'] ?? 0) - (d.topics['EMPLOYMENT_WORKING_LIFE'] ?? 0);
    const gapLabel =
      Math.abs(gap) < 0.05 ? 'Even' : gap > 0 ? `+${gap.toFixed(1)}% marriage` : `+${Math.abs(gap).toFixed(1)}% work`;

    dramaCardEl.innerHTML = `
      <div class="inspector-top">
        <div>
          <span class="inspector-era" style="--era-color:${era.color}"><span class="corpus-era-dot"></span>${era.label} · ${era.name}${d.moin ? ' · Haseena Moin' : ''}</span>
          <h3>${d.title} <span>(${d.year})</span></h3>
        </div>
        <div class="inspector-badges">
          <span>${d.units} units</span>
          <span>${d.hours.toFixed(1)} hrs</span>
          <span>${d.coveragePct.toFixed(1)}% topic cov.</span>
        </div>
      </div>

      <div class="inspector-kpis">
        <div><strong>${d.qcFemalePct.toFixed(1)}%</strong><span>Female-presenting share</span></div>
        <div><strong>${d.femaleMinHr.toFixed(2)}</strong><span>Female min / recorded hr</span></div>
        <div><strong>${gapLabel}</strong><span>Dialogue lean (marriage vs. work)</span></div>
        <div><strong>${d.speechCoveragePct.toFixed(1)}%</strong><span>Detected speech density</span></div>
      </div>

      <div class="inspector-voice-bar">
        <div class="voice-bar-label">
          <span>QC acoustic voice split</span>
          <span>F ${d.qcFemalePct.toFixed(1)}% · M ${d.qcMalePct.toFixed(1)}% · Uncertain ${d.qcUncertainPct.toFixed(1)}%</span>
        </div>
        <div class="stacked-bar">
          <i style="width:${d.qcFemalePct}%;background:#9e4770"></i>
          <i style="width:${d.qcMalePct}%;background:#2e6985"></i>
          <i style="width:${d.qcUncertainPct}%;background:#b5b6ba"></i>
        </div>
      </div>

      <div class="inspector-topics">
        <p class="inspector-topics-title">Highest-prevalence coded topics (% of ${d.commonWindows.toLocaleString()} common-support windows)</p>
        <div class="inspector-topic-rows">
          ${topTopics
            .map(
              t => `<div class="inspector-topic-row">
                <span>${t.label}</span>
                <div class="mini-bar-track"><i style="width:${Math.min(100, t.val * 2.2)}%"></i></div>
                <strong>${t.val.toFixed(1)}%</strong>
              </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderTimeline(): void {
    const isMob = window.innerWidth <= 640;
    const W = isMob ? 360 : 760;
    const H = isMob ? 275 : 290;
    const padL = isMob ? 38 : 52;
    const padR = isMob ? 14 : 22;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const fTick = isMob ? 11.5 : 11;

    const vals = dramas.map(d => getDramaMetric(d, timelineMetric));
    let yMin = timelineMetric === 'marriageMinusEmp' ? Math.min(-18, ...vals) - 2 : 0;
    let yMax = Math.max(...vals) * 1.12;
    if (timelineMetric === 'qcFemalePct') yMax = Math.max(70, yMax);
    if (timelineMetric === 'marriageMinusEmp') yMax = Math.max(20, Math.max(...vals) + 3);

    const toX = (yr: number) => padL + ((yr - 1973) / (2025 - 1973)) * plotW;
    const toY = (v: number) => padT + ((yMax - v) / (yMax - yMin)) * plotH;

    // Era background bands
    const eraRanges: [number, number, string][] = [
      [1974, 1989.5, '#246878'],
      [1989.5, 2007.5, '#b15877'],
      [2007.5, 2017.5, '#6c67a5'],
      [2017.5, 2024.5, '#a37425'],
    ];
    const bands = eraRanges
      .map(([a, b, c], idx) => {
        const x1 = toX(a);
        const x2 = toX(b);
        const eraMean = mean(dramas.filter(d => d.era === idx + 1).map(d => getDramaMetric(d, timelineMetric))) ?? 0;
        const my = toY(eraMean);
        return `<rect x="${x1}" y="${padT}" width="${x2 - x1}" height="${plotH}" fill="${c}" opacity="0.045"/>
                <line x1="${x1 + 3}" y1="${my}" x2="${x2 - 3}" y2="${my}" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72"/>`;
      })
      .join('');

    // Y grid ticks
    const step = yMax - yMin > 45 ? 15 : yMax - yMin > 22 ? 10 : 5;
    const startTick = Math.ceil(yMin / step) * step;
    const yTicks: string[] = [];
    for (let t = startTick; t <= yMax; t += step) {
      const y = toY(t);
      const isZero = t === 0;
      yTicks.push(
        `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${isZero ? '#5d5d57' : '#d8d7cf'}" stroke-width="${isZero ? 1.1 : 1}"/>` +
          `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="${fTick}" fill="#5d5d57">${t}${timelineMetric === 'femaleMinHr' || timelineMetric === 'marriageMinusEmp' ? '' : '%'}</text>`
      );
    }

    const xTickYears = isMob ? [1975, 1990, 2005, 2024] : [1975, 1985, 1995, 2005, 2015, 2024];
    const xTicks = xTickYears
      .map(yr => `<text x="${toX(yr)}" y="${H - 10}" text-anchor="middle" font-size="${fTick}" fill="#5d5d57">${yr}</text>`)
      .join('');

    const yearSeen = new Map<number, number>();
    const dots = dramas
      .map(d => {
        const idx = yearSeen.get(d.year) ?? 0;
        yearSeen.set(d.year, idx + 1);
        const jitter = idx === 0 ? 0 : (idx % 2 === 1 ? 1 : -1) * Math.ceil(idx / 2) * (isMob ? 2.4 : 3.4);
        const cx = toX(d.year) + jitter;
        const cy = toY(getDramaMetric(d, timelineMetric));
        const era = eras.find(e => e.id === d.era)!;
        const sel = d.id === selectedDramaId;
        const r = sel ? (isMob ? 7.2 : 6.4) : isMob ? 5.6 : 4.8;
        return `<g class="timeline-dot-group" data-drama-id="${d.id}" tabindex="0" role="button" aria-label="${d.title} (${d.year}): ${formatMetric(getDramaMetric(d, timelineMetric), timelineMetric)}">
          <circle cx="${cx}" cy="${cy}" r="${isMob ? 15 : 10}" fill="transparent"/>
          ${sel ? `<circle cx="${cx}" cy="${cy}" r="${isMob ? 12 : 11}" fill="${era.color}" opacity="0.22"/>` : ''}
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${era.color}" stroke="${sel ? '#151515' : '#fff'}" stroke-width="${sel ? 2 : 1.2}"/>
          <title>${d.title} (${d.year}): ${formatMetric(getDramaMetric(d, timelineMetric), timelineMetric)}</title>
        </g>`;
      })
      .join('');

    timelineSvgEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="corpus-chart-svg" role="img" aria-label="44 dramas plotted by premiere year">${bands}${yTicks.join('')}${xTicks}${dots}</svg>`;

    const current = dramas.find(d => d.id === selectedDramaId) ?? dramas[0];
    if (dramaSelectEl) dramaSelectEl.value = current.id;
    renderInspector(current);
  }

  timelineSelectEl.addEventListener('change', () => {
    timelineMetric = timelineSelectEl.value;
    renderTimeline();
  });

  dramaSelectEl?.addEventListener('change', () => {
    selectedDramaId = dramaSelectEl.value;
    renderTimeline();
  });

  timelineSvgEl.addEventListener('click', ev => {
    const g = (ev.target as Element).closest<SVGGElement>('[data-drama-id]');
    if (!g) return;
    selectedDramaId = g.dataset.dramaId!;
    renderTimeline();
  });

  timelineSvgEl.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const g = (ev.target as Element).closest<SVGGElement>('[data-drama-id]');
    if (!g) return;
    ev.preventDefault();
    selectedDramaId = g.dataset.dramaId!;
    renderTimeline();
  });

  // --- MODULE 3: MARRIAGE VS EMPLOYMENT + AUDIT SWITCHER ---
  const auditSvgEl = document.getElementById('audit-svg')!;
  const auditNoteEl = document.getElementById('audit-source-note')!;

  function renderAudit(): void {
    const isMob = window.innerWidth <= 640;
    const W = isMob ? 360 : 680;
    const H = isMob ? 245 : 235;
    const padL = isMob ? 36 : 48;
    const padR = isMob ? 10 : 18;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const fTick = isMob ? 11.5 : 11;
    const fVal = isMob ? 11 : 10.5;
    const fEra = isMob ? 11.5 : 11.5;

    const rows = eras.map(era => {
      if (auditSource === 'model') {
        const list = dramas.filter(d => d.era === era.id);
        return {
          era,
          marriage: mean(list.map(d => d.topics['MARRIAGE_ARRANGEMENTS'])) ?? 0,
          employment: mean(list.map(d => d.topics['EMPLOYMENT_WORKING_LIFE'])) ?? 0,
          money: mean(list.map(d => d.topics['MONEY_MATERIAL_CONCERNS'])) ?? 0,
        };
      }
      const idx = auditSource === 'A' ? 0 : 1;
      const ea = (corpusData.auditByEra as Record<string, Record<string, number[]>>)[era.label];
      return {
        era,
        marriage: ea['MARRIAGE_ARRANGEMENTS'][idx],
        employment: ea['EMPLOYMENT_WORKING_LIFE'][idx],
        money: ea['MONEY_MATERIAL_CONCERNS'][idx],
      };
    });

    const isPct = auditSource === 'model';
    const yMax = isPct ? 24 : 10;
    const ticks = isPct ? [0, 6, 12, 18, 24] : [0, 2, 4, 6, 8, 10];
    const toY = (v: number) => padT + ((yMax - v) / yMax) * plotH;

    const grid = ticks
      .map(t => {
        const y = toY(t);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${t === 0 ? '#5d5d57' : '#d8d7cf'}" stroke-width="1"/>
                <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="${fTick}" fill="#5d5d57">${t}${isPct ? '%' : ''}</text>`;
      })
      .join('');

    const slotW = plotW / eras.length;
    const bw = isMob ? 24 : 26;
    const groups = rows
      .map((r, i) => {
        const cx = padL + slotW * (i + 0.5);
        const items = [
          { val: r.marriage, color: '#f36b40', dx: -bw - 2, label: isPct ? `${r.marriage.toFixed(1)}%` : String(r.marriage) },
          { val: r.employment, color: '#246878', dx: 2, label: isPct ? `${r.employment.toFixed(1)}%` : String(r.employment) },
        ];
        const rects = items
          .map(it => {
            const y = toY(it.val);
            const h = Math.max(2, toY(0) - y);
            return `<rect x="${cx + it.dx}" y="${y}" width="${bw}" height="${h}" rx="3.5" fill="${it.color}"/>
                    <text x="${cx + it.dx + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="${fVal}" font-weight="700" fill="#151515">${it.label}</text>`;
          })
          .join('');
        return `${rects}<text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="${fEra}" font-weight="600" fill="#151515">${isMob ? r.era.short : r.era.label}</text>`;
      })
      .join('');

    auditSvgEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="corpus-chart-svg" role="img" aria-label="Marriage vs employment prevalence across four eras">${grid}${groups}</svg>`;

    if (auditSource === 'model') {
      auditNoteEl.textContent =
        'Equal-drama era averages across 23,567 retained dialogue passages. Marriage exceeds employment in 1 of 7 earliest dramas and 9 of 11 latest dramas; both independent Urdu auditors observed the same reversal between the earliest and latest eras.';
    } else if (auditSource === 'A') {
      auditNoteEl.textContent =
        'Reviewer A read raw Urdu transcripts alone (25 passages per era). Employment leads in 1974-1989 (4 vs 2) and marriage leads in 2018-2024 (7 vs 3). Model F1 vs A on employment: 34%.';
    } else {
      auditNoteEl.textContent =
        'Reviewer B read Urdu transcripts with machine-assisted Roman Urdu and English aids (25 passages per era). Employment leads in 1974-1989 (4 vs 1) and marriage leads in 2018-2024 (3 vs 2). Model F1 vs B on employment: 79%.';
    }
  }

  root.querySelectorAll<HTMLButtonElement>('[data-audit-source]').forEach(btn => {
    btn.addEventListener('click', () => {
      auditSource = btn.dataset.auditSource as AuditSource;
      root.querySelectorAll('[data-audit-source]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderAudit();
    });
  });

  // --- MODULE 4: ATTRIBUTION EXPLORER ---
  const attrBarsEl = document.getElementById('attr-bars')!;
  const attrSummaryEl = document.getElementById('attr-summary')!;
  const ATTR_CODES = [
    'MARRIAGE_ARRANGEMENTS',
    'EMPLOYMENT_WORKING_LIFE',
    'MONEY_MATERIAL_CONCERNS',
    'FAMILY_DUTIES_EXPECTATIONS',
    'EDUCATION_TRAINING',
    'PARTNER_RELATIONSHIP',
    'EXPLICIT_CIVILIAN_POLITICAL_DISCUSSION',
    'CIVIC_PUBLIC_SERVICES_RIGHTS_CIVILIAN_INSTITUTIONS',
  ];

  function renderAttribution(): void {
    const list = dramas.filter(d => d.era === attrEraId);
    const rows = ATTR_CODES.map(code => {
      const label = topics.find(t => t.code === code)!.label;
      const valid = list.map(d => d.attr[code]).filter((x): x is [number, number, number] => x !== null);
      const f = mean(valid.map(v => v[0])) ?? 0;
      const m = mean(valid.map(v => v[1])) ?? 0;
      const o = mean(valid.map(v => v[2])) ?? 0;
      return { label, f, m, o, n: valid.length };
    });

    const allUnresolved = mean(
      topics.map(t => {
        const valid = list.map(d => d.attr[t.code]).filter((x): x is [number, number, number] => x !== null);
        return mean(valid.map(v => v[2])) ?? 0;
      })
    ) ?? 0;

    const eraLabel = eras.find(e => e.id === attrEraId)!.label;
    attrSummaryEl.textContent = `In ${eraLabel}, an average of ${allUnresolved.toFixed(1)}% of positive topic evidence sets across all 12 topics cannot be tied to a single known voice (multi-speaker, uncertain voice, or unresolved alignment).`;

    attrBarsEl.innerHTML = rows
      .map(
        r => `<div class="attr-row">
          <div class="attr-row-head">
            <span>${r.label}</span>
            <span class="attr-nums">F ${r.f.toFixed(1)}% · M ${r.m.toFixed(1)}% · Other ${r.o.toFixed(1)}%</span>
          </div>
          <div class="stacked-bar stacked-bar-lg">
            <i style="width:${r.f}%;background:#9e4770" title="Female-presenting: ${r.f.toFixed(1)}%"></i>
            <i style="width:${r.m}%;background:#2e6985" title="Male-presenting: ${r.m.toFixed(1)}%"></i>
            <i style="width:${r.o}%;background:#c2c1b9" title="Multi-speaker / uncertain / unresolved: ${r.o.toFixed(1)}%"></i>
          </div>
        </div>`
      )
      .join('');
  }

  root.querySelectorAll<HTMLButtonElement>('[data-attr-era]').forEach(btn => {
    btn.addEventListener('click', () => {
      attrEraId = Number(btn.dataset.attrEra);
      root.querySelectorAll('[data-attr-era]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderAttribution();
    });
  });

  // --- MODULE 4B: LIVE AUDIO DIARIZATION & WORD-ALIGNMENT PLAYER ---
  const audioEl = document.getElementById('corpus-audio-el') as HTMLAudioElement | null;
  const playBtn = document.getElementById('audio-play-btn') as HTMLButtonElement | null;
  const timeReadout = document.getElementById('audio-time-readout');
  const wordReadout = document.getElementById('audio-word-readout');
  const clipDesc = document.getElementById('audio-clip-desc');
  const lanesEl = document.getElementById('audio-lanes');
  const timelineWrap = document.getElementById('audio-timeline-wrap');
  const wordsWrap = document.getElementById('audio-words-wrap');
  let playheadEl: HTMLElement | null = null;

  let activeClipId = audioDemos[0].id;
  let rafId = 0;

  function getActiveClip() {
    return audioDemos.find(c => c.id === activeClipId) ?? audioDemos[0];
  }

  function syncAudioUI(t: number): void {
    const clip = getActiveClip();
    const pct = Math.max(0, Math.min(100, (t / clip.duration) * 100));
    if (playheadEl) playheadEl.style.left = `${pct}%`;
    if (timelineWrap) timelineWrap.setAttribute('aria-valuenow', t.toFixed(2));
    if (timeReadout) timeReadout.textContent = `${t.toFixed(2).padStart(5, '0')} s / ${clip.duration.toFixed(2)} s`;

    if (wordsWrap) {
      let activeWord: (typeof clip.words)[number] | null = null;
      const btns = wordsWrap.querySelectorAll<HTMLButtonElement>('[data-word-idx]');
      btns.forEach(btn => {
        const idx = Number(btn.dataset.wordIdx);
        const w = clip.words[idx];
        const hit = t >= w.s - 0.04 && t <= w.e + 0.06;
        btn.classList.toggle('is-active', hit);
        if (hit) activeWord = w;
      });
      if (wordReadout && activeWord) {
        const aw = activeWord as { w: string; s: number; e: number; spk: number };
        const spkText = aw.spk === 0 ? 'Speaker A' : aw.spk === 1 ? 'Speaker B' : aw.spk === -1 ? 'Overlap (A + B)' : 'Unassigned';
        wordReadout.textContent = `${aw.w}  (${aw.s.toFixed(2)}-${aw.e.toFixed(2)} s · ${spkText})`;
      }
    }
  }

  function tickAudio(): void {
    if (!audioEl || audioEl.paused) {
      rafId = 0;
      return;
    }
    syncAudioUI(audioEl.currentTime);
    rafId = requestAnimationFrame(tickAudio);
  }

  function setPlayBtnState(playing: boolean): void {
    if (!playBtn) return;
    playBtn.classList.toggle('is-playing', playing);
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.setAttribute('aria-label', playing ? 'Pause audio clip' : 'Play audio clip');
  }

  function renderAudioClip(): void {
    if (!audioEl || !lanesEl || !wordsWrap) return;
    const clip = getActiveClip();
    audioEl.pause();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    audioEl.src = clip.audioUrl;
    audioEl.currentTime = 0;
    setPlayBtnState(false);
    if (clipDesc) clipDesc.textContent = clip.subtitle;
    if (wordReadout) wordReadout.textContent = 'Press play or tap any Urdu word below';

    const laneHtml = [0, 1]
      .map(spkIdx => {
        const color = spkIdx === 0 ? '#246878' : '#9e4770';
        const bars = clip.tracks
          .filter(tr => tr.spk === spkIdx)
          .map(tr => {
            const left = (tr.s / clip.duration) * 100;
            const width = Math.max(0.6, ((tr.e - tr.s) / clip.duration) * 100);
            return `<span class="audio-seg" style="left:${left}%;width:${width}%;background:${color}" title="${clip.speakers[spkIdx]}: ${tr.s.toFixed(2)}-${tr.e.toFixed(2)} s"></span>`;
          })
          .join('');
        return `<div class="audio-lane">
          <span class="audio-lane-label">${clip.speakers[spkIdx]}</span>
          <div class="audio-lane-track">${bars}</div>
        </div>`;
      })
      .join('');

    const ovHtml = clip.overlaps
      .map(ov => {
        const left = (ov.s / clip.duration) * 100;
        const width = Math.max(0.5, ((ov.e - ov.s) / clip.duration) * 100);
        return `<span class="audio-ov-band" style="left:${left}%;width:${width}%" title="Overlap: ${ov.s.toFixed(2)}-${ov.e.toFixed(2)} s"></span>`;
      })
      .join('');

    const ticks = [0, 5, 10, 15, 20]
      .map(sec => `<span style="left:${(sec / clip.duration) * 100}%">${sec}s</span>`)
      .join('');

    lanesEl.innerHTML = `<div class="audio-lanes-inner">${laneHtml}<div class="audio-ov-layer" id="audio-track-region">${ovHtml}<div class="audio-playhead" id="audio-playhead"></div></div></div><div class="audio-axis">${ticks}</div>`;
    playheadEl = document.getElementById('audio-playhead');

    wordsWrap.innerHTML = clip.words
      .map((w, i) => {
        const spkClass = w.spk === 0 ? 'spk-a' : w.spk === 1 ? 'spk-b' : w.spk === -1 ? 'spk-ov' : 'spk-none';
        return `<button type="button" class="audio-word-chip ${spkClass}" data-word-idx="${i}" title="${w.s.toFixed(2)}-${w.e.toFixed(2)} s">${w.w}</button>`;
      })
      .join('');

    syncAudioUI(0);
  }

  if (audioEl && playBtn && timelineWrap && wordsWrap) {
    playBtn.addEventListener('click', () => {
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
        setPlayBtnState(true);
        rafId = requestAnimationFrame(tickAudio);
      } else {
        audioEl.pause();
        setPlayBtnState(false);
      }
    });

    audioEl.addEventListener('ended', () => {
      setPlayBtnState(false);
      syncAudioUI(getActiveClip().duration);
    });

    timelineWrap.addEventListener('click', ev => {
      const region = document.getElementById('audio-track-region') ?? timelineWrap;
      const rect = region.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      const target = ratio * getActiveClip().duration;
      audioEl.currentTime = target;
      syncAudioUI(target);
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
        setPlayBtnState(true);
        rafId = requestAnimationFrame(tickAudio);
      }
    });

    wordsWrap.addEventListener('click', ev => {
      const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-word-idx]');
      if (!btn) return;
      const w = getActiveClip().words[Number(btn.dataset.wordIdx)];
      audioEl.currentTime = w.s;
      syncAudioUI(w.s);
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
        setPlayBtnState(true);
        rafId = requestAnimationFrame(tickAudio);
      }
    });

    root.querySelectorAll<HTMLButtonElement>('[data-audio-clip]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeClipId = btn.dataset.audioClip!;
        root.querySelectorAll('[data-audio-clip]').forEach(b => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        renderAudioClip();
      });
    });

    document.addEventListener(
      'astro:before-swap',
      () => {
        audioEl.pause();
        if (rafId) cancelAnimationFrame(rafId);
      },
      { once: true }
    );
  }

  // --- MODULE 5: BOX 1 DIALOGUE STEPPER ---
  const boxDisplayEl = document.getElementById('box-example-display')!;

  function renderBox(): void {
    const ex = corpusData.boxExamples.find(b => b.id === boxId)!;
    const timing = boxWordTimings[boxId];
    const minT = timing.words[0].s;
    const maxT = timing.words[timing.words.length - 1].e;
    const spanT = Math.max(0.2, maxT - minT);

    const wordBlocks = timing.words
      .map(w => {
        const left = ((w.s - minT) / spanT) * 100;
        const width = Math.max(5, ((w.e - w.s) / spanT) * 100);
        return `<div class="box-align-word" style="left:${left}%;width:${width}%" title="${w.w}: ${w.s.toFixed(2)}-${w.e.toFixed(2)} s">
          <span dir="rtl" lang="ur">${w.w}</span>
        </div>`;
      })
      .join('');

    const coreStart = boxId === 'A' ? 20 : 18;
    const coreEnd = boxId === 'A' ? 26 : 29;
    const stages = [
      {
        label: '1. Raw Urdu ASR',
        content: `<p class="urdu-quote" dir="rtl" lang="ur">${ex.urdu}</p>
                  <p class="box-meta-note">Unchanged Faster-Whisper output from a scope-cleared 100-word window outside the blinded human audit.</p>`,
      },
      {
        label: '2. Roman Urdu & gloss',
        content: `<p class="urdu-quote urdu-quote-sm" dir="rtl" lang="ur">${ex.urdu}</p>
                  <p class="box-roman"><strong>Roman Urdu:</strong> ${ex.roman}</p>
                  <p class="box-gloss"><strong>English gloss:</strong> ${ex.gloss}</p>`,
      },
      {
        label: '3. Word timing & speaker',
        content: `<p class="box-roman"><strong>How each word maps to time and voice:</strong> The forced aligner pins every Urdu word to exact milliseconds (${minT.toFixed(2)}-${maxT.toFixed(2)} s), and all ${timing.words.length} words fall cleanly inside one continuous speaker segment (${timing.speakerLabel}, ${timing.regionStart.toFixed(2)}-${timing.regionEnd.toFixed(2)} s).</p>
                  <div class="box-align-viz">
                    <div class="box-align-row-label">Aligned Urdu words (${minT.toFixed(2)} s &rarr; ${maxT.toFixed(2)} s)</div>
                    <div class="box-align-track">${wordBlocks}</div>
                    <div class="box-align-row-label">Speaker track (unchanged under &plusmn;250 ms timing shifts)</div>
                    <div class="box-speaker-bar">${timing.speakerLabel}</div>
                  </div>
                  <p class="box-code-line">Source IDs: <code>${ex.sourceIds}</code></p>`,
      },
      {
        label: '4. Coded topic window',
        content: `<p class="box-topic-badge">${ex.topic} = PRESENT</p>
                  <p class="box-roman">Every episode is sliced into nonoverlapping 100-word windows. Here, the highlighted words (positions ${coreStart}-${coreEnd} of 100) trigger one positive window for <strong>${ex.topic}</strong>.</p>
                  <div class="box-window-strip" aria-label="100-word window highlighting positions ${coreStart} to ${coreEnd}">
                    <span class="box-window-highlight" style="left:${coreStart}%;width:${coreEnd - coreStart + 1}%"></span>
                  </div>
                  <div class="box-window-axis"><span>Word 1</span><span>Evidence: words ${coreStart}-${coreEnd}</span><span>Word 100</span></div>
                  <p class="box-code-line">Window ID: <code>${ex.windowId}</code></p>`,
      },
    ];

    boxDisplayEl.innerHTML = `
      <div class="box-head-row">
        <strong>${ex.title}</strong>
        <span>${ex.era} · ${ex.topic}</span>
      </div>
      <div class="box-stage-pills" role="group" aria-label="Pipeline stage">
        ${stages
          .map(
            (s, i) => `<button type="button" class="db-tab ${i === boxStage ? 'active' : ''}" data-box-stage="${i}" aria-pressed="${i === boxStage}">${s.label}</button>`
          )
          .join('')}
      </div>
      <div class="box-stage-panel">${stages[boxStage].content}</div>
    `;
  }

  root.querySelectorAll<HTMLButtonElement>('[data-box-example]').forEach(btn => {
    btn.addEventListener('click', () => {
      boxId = btn.dataset.boxExample as 'A' | 'B';
      root.querySelectorAll('[data-box-example]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderBox();
    });
  });

  boxDisplayEl.addEventListener('click', ev => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-box-stage]');
    if (!btn) return;
    boxStage = Number(btn.dataset.boxStage);
    renderBox();
  });

  // Initial render + re-render SVGs when crossing desktop/mobile breakpoint
  let lastMob = window.innerWidth <= 640;
  const onResize = () => {
    const nowMob = window.innerWidth <= 640;
    if (nowMob !== lastMob) {
      lastMob = nowMob;
      renderRoster();
      renderTimeline();
      renderAudit();
    }
  };
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('astro:before-swap', () => window.removeEventListener('resize', onResize), { once: true });

  // Collapse the 44-drama chip drawer by default on narrow mobile screens so users don't scroll through 44 pills before seeing the timeline
  const drawer = root.querySelector<HTMLDetailsElement>('.roster-drawer');
  if (drawer && window.innerWidth <= 640) drawer.open = false;

  renderRoster();
  renderTimeline();
  renderAudit();
  renderAttribution();
  renderAudioClip();
  renderBox();
}

document.addEventListener('astro:page-load', initCorpusExplorer);
initCorpusExplorer();
