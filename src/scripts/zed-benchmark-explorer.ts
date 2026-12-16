import {
  benchmarkRuns,
  benchmarkTasks,
  type ArmId,
  type BenchmarkRun,
  type TierId
} from '../data/zed-benchmark';

type MetricKey = 'tokens' | 'lines' | 'seconds';
type TierFilter = 'all' | TierId;

const ARM_ORDER: ArmId[] = ['codex-solo', 'dual-agent', 'agy-solo'];
const ARM_META: Record<ArmId, { label: string; color: string }> = {
  'codex-solo': { label: 'codex-solo', color: '#246878' },
  'dual-agent': { label: 'dual-agent', color: '#f36b40' },
  'agy-solo': { label: 'agy-solo', color: '#7a786e' }
};

let activeCleanup: (() => void) | null = null;

function fmtNum(n: number): string {
  return n.toLocaleString('en-US');
}

function fmtTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function mountZedBenchmark() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const root = document.getElementById('zed-benchmark');
  if (!root) return;

  const chartHost = document.getElementById('zed-chart-host');
  const summaryHost = document.getElementById('zed-summary-strip');
  const inspectorHost = document.getElementById('zed-task-inspector');
  const statusLine = document.getElementById('zed-bench-status');
  const metricBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-zed-metric]')];
  const tierBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-zed-tier]')];

  if (!chartHost || !summaryHost || !inspectorHost) return;

  let metric: MetricKey = 'tokens';
  let tier: TierFilter = 'all';
  let selectedTaskId = benchmarkTasks[4].taskId; // urllib3-5344 highlights the lone failure + diff discipline clearly

  const cleanups: Array<() => void> = [];

  function getFilteredTasks() {
    return tier === 'all'
      ? benchmarkTasks
      : benchmarkTasks.filter(t => t.tier === tier);
  }

  function getRun(taskId: string, arm: ArmId): BenchmarkRun | undefined {
    return benchmarkRuns.find(r => r.taskId === taskId && r.arm === arm);
  }

  function metricValue(run: BenchmarkRun): number {
    if (metric === 'tokens') return run.uncachedTokens;
    if (metric === 'lines') return run.linesChanged;
    return run.seconds;
  }

  function formatMetricValue(run: BenchmarkRun): string {
    if (metric === 'tokens') {
      if (run.partialTokens && run.uncachedTokens === 0) return 'N/A (600s timeout)';
      if (run.partialTokens) return `${fmtTokens(run.uncachedTokens)}* (agy only)`;
      return `${fmtTokens(run.uncachedTokens)} tok`;
    }
    if (metric === 'lines') return `${run.linesChanged} lines`;
    return run.timedOut ? '600.0s (timeout)' : `${run.seconds.toFixed(1)}s`;
  }

  function renderSummary(tasks: typeof benchmarkTasks) {
    const taskIds = new Set(tasks.map(t => t.taskId));
    const subset = benchmarkRuns.filter(r => taskIds.has(r.taskId));

    const completePairs = tasks.filter(t => {
      const c = getRun(t.taskId, 'codex-solo');
      const d = getRun(t.taskId, 'dual-agent');
      return c && d && !c.partialTokens && !d.partialTokens;
    });
    const codexPairTok = completePairs.reduce(
      (sum, t) => sum + (getRun(t.taskId, 'codex-solo')?.uncachedTokens ?? 0),
      0
    );
    const dualPairTok = completePairs.reduce(
      (sum, t) => sum + (getRun(t.taskId, 'dual-agent')?.uncachedTokens ?? 0),
      0
    );
    const ratio = codexPairTok > 0 ? (dualPairTok / codexPairTok).toFixed(2) : '—';

    const cardsHtml = ARM_ORDER.map(arm => {
      const armRuns = subset.filter(r => r.arm === arm);
      const passes = armRuns.filter(r => r.fullPass).length;
      const timeouts = armRuns.filter(r => r.timedOut).length;
      const avgDiff = armRuns.length
        ? (armRuns.reduce((s, r) => s + r.linesChanged, 0) / armRuns.length).toFixed(1)
        : '0.0';
      const delTotal = armRuns.reduce((s, r) => s + r.delegations, 0);

      let sub = `${avgDiff} avg diff lines · ${timeouts} timeout${timeouts === 1 ? '' : 's'}`;
      if (arm === 'dual-agent') {
        sub = `${ratio}× codex tokens (${completePairs.length} paired) · ${delTotal} delegations`;
      }

      return `
        <div class="zed-arm-card">
          <div class="zed-arm-head">
            <i style="background:${ARM_META[arm].color}"></i>
            <strong>${ARM_META[arm].label}</strong>
          </div>
          <div class="zed-arm-pass">${passes} / ${armRuns.length} pass</div>
          <div class="zed-arm-sub">${sub}</div>
        </div>
      `;
    }).join('');

    summaryHost!.innerHTML = cardsHtml;
  }

  function renderChart(tasks: typeof benchmarkTasks) {
    const allRuns = tasks.flatMap(t =>
      ARM_ORDER.map(arm => getRun(t.taskId, arm)).filter((r): r is BenchmarkRun => Boolean(r))
    );
    const maxVal = Math.max(
      1,
      ...allRuns.map(r => (metric === 'tokens' && r.partialTokens && r.uncachedTokens === 0 ? 0 : metricValue(r)))
    );

    const rowsHtml = tasks.map(task => {
      const isSelected = task.taskId === selectedTaskId;
      const bars = ARM_ORDER.map(arm => {
        const run = getRun(task.taskId, arm);
        if (!run) return '';
        const val = metricValue(run);
        const missingTok = metric === 'tokens' && run.partialTokens && val === 0;
        const pct = missingTok ? 0 : Math.max(2, (val / maxVal) * 100);
        const statusBadge = !run.fullPass
          ? '<span class="zed-tag zed-tag-fail">FAIL</span>'
          : run.timedOut
            ? '<span class="zed-tag zed-tag-warn">PASS · 600s</span>'
            : '';

        return `
          <div class="zed-bar-row">
            <span class="zed-bar-arm">${ARM_META[arm].label}</span>
            <div class="zed-bar-track${missingTok ? ' is-missing' : ''}">
              ${
                missingTok
                  ? '<span class="zed-missing-bar">terminated before usage event</span>'
                  : `<i style="width:${pct.toFixed(1)}%;background:${ARM_META[arm].color}" class="${run.partialTokens && metric === 'tokens' ? 'is-partial' : ''}"></i>`
              }
            </div>
            <span class="zed-bar-val">${formatMetricValue(run)} ${statusBadge}</span>
          </div>
        `;
      }).join('');

      return `
        <button
          type="button"
          class="zed-task-row${isSelected ? ' is-selected' : ''}"
          data-select-task="${task.taskId}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <div class="zed-task-head">
            <strong>${task.repo}</strong>
            <span>${task.tierLabel}</span>
          </div>
          <div class="zed-task-bars">${bars}</div>
        </button>
      `;
    }).join('');

    chartHost!.innerHTML = rowsHtml;

    chartHost!.querySelectorAll<HTMLButtonElement>('[data-select-task]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.selectTask;
        if (!id) return;
        selectedTaskId = id;
        render();
      });
    });
  }

  function renderInspector(tasks: typeof benchmarkTasks) {
    const task = tasks.find(t => t.taskId === selectedTaskId) ?? tasks[0];
    if (!task) return;
    selectedTaskId = task.taskId;

    const runs = ARM_ORDER.map(arm => getRun(task.taskId, arm)).filter(
      (r): r is BenchmarkRun => Boolean(r)
    );

    const cols = runs
      .map(r => {
        const hiddenInfo =
          r.hiddenPassCount !== null
            ? `${r.hiddenPassCount} passed / ${r.hiddenFailCount ?? 0} failed`
            : 'All hidden tests passed';
        const tokText =
          r.partialTokens && r.uncachedTokens === 0
            ? 'Not emitted (600s timeout)'
            : r.partialTokens
              ? `${fmtNum(r.uncachedTokens)}* (Antigravity side only)`
              : fmtNum(r.uncachedTokens);

        return `
          <div class="zed-insp-col">
            <div class="zed-arm-head">
              <i style="background:${ARM_META[r.arm].color}"></i>
              <strong>${ARM_META[r.arm].label}</strong>
              <span class="zed-tag ${r.fullPass ? 'zed-tag-pass' : 'zed-tag-fail'}">${r.fullPass ? 'PASS' : 'FAIL'}</span>
            </div>
            <dl class="zed-insp-dl">
              <div><dt>Wall time</dt><dd>${r.seconds.toFixed(1)}s${r.timedOut ? ' (timeout)' : ''}</dd></div>
              <div><dt>Diff</dt><dd>${r.linesChanged} lines · ${r.filesChanged} file${r.filesChanged === 1 ? '' : 's'}</dd></div>
              <div><dt>Uncached tok</dt><dd>${tokText}</dd></div>
              <div><dt>Hidden grade</dt><dd>${hiddenInfo}</dd></div>
              <div><dt>Delegations</dt><dd>${r.delegations}</dd></div>
            </dl>
          </div>
        `;
      })
      .join('');

    inspectorHost!.innerHTML = `
      <div class="zed-insp-top">
        <div>
          <h3>${task.repo} <span>(${task.tierLabel})</span></h3>
          <p class="zed-insp-note">${task.note}</p>
        </div>
        <code class="zed-order-pill">Order: ${task.armOrder}</code>
      </div>
      <div class="zed-insp-grid">${cols}</div>
    `;
  }

  function render() {
    const tasks = getFilteredTasks();
    if (!tasks.some(t => t.taskId === selectedTaskId) && tasks[0]) {
      selectedTaskId = tasks[0].taskId;
    }

    metricBtns.forEach(btn => {
      const active = btn.dataset.zedMetric === metric;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    tierBtns.forEach(btn => {
      const active = btn.dataset.zedTier === tier;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    renderSummary(tasks);
    renderChart(tasks);
    renderInspector(tasks);

    if (statusLine) {
      const metricName =
        metric === 'tokens'
          ? 'uncached tokens'
          : metric === 'lines'
            ? 'diff size (lines changed)'
            : 'wall-clock time (seconds)';
      statusLine.textContent = `Showing ${tasks.length} PRs (${tasks.length * 3} runs) by ${metricName}. Click any PR row to inspect paired details.`;
    }
  }

  metricBtns.forEach(btn => {
    const handler = () => {
      const next = btn.dataset.zedMetric as MetricKey | undefined;
      if (!next || next === metric) return;
      metric = next;
      render();
    };
    btn.addEventListener('click', handler);
    cleanups.push(() => btn.removeEventListener('click', handler));
  });

  tierBtns.forEach(btn => {
    const handler = () => {
      const next = btn.dataset.zedTier as TierFilter | undefined;
      if (!next || next === tier) return;
      tier = next;
      render();
    };
    btn.addEventListener('click', handler);
    cleanups.push(() => btn.removeEventListener('click', handler));
  });

  render();

  activeCleanup = () => {
    cleanups.forEach(fn => fn());
  };
}

document.addEventListener('astro:page-load', mountZedBenchmark);
document.addEventListener('astro:before-swap', () => {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
});
