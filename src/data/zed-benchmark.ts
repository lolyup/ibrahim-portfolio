export type ArmId = 'codex-solo' | 'dual-agent' | 'agy-solo';
export type TierId = '1-routine' | '3-internals';

export interface BenchmarkRun {
  taskId: string;
  shortLabel: string;
  tier: TierId;
  tierLabel: string;
  repo: string;
  arm: ArmId;
  armOrder: string;
  fullPass: boolean;
  hiddenPassCount: number | null;
  hiddenFailCount: number | null;
  seconds: number;
  timedOut: boolean;
  filesChanged: number;
  linesChanged: number;
  delegations: number;
  uncachedTokens: number;
  partialTokens: boolean;
  codexOutputTok: number;
  agyOutputTok: number;
  agyThinkingTok: number;
  webLeak: boolean;
  venvMutated: boolean;
}

export interface BenchmarkTaskSummary {
  taskId: string;
  shortLabel: string;
  repo: string;
  tier: TierId;
  tierLabel: string;
  armOrder: string;
  note: string;
}

export const benchmarkMeta = {
  studyDate: '2026-12-13',
  seed: 20261213,
  timeoutSeconds: 600,
  forceCouncil: true,
  models: {
    codex: 'gpt-6.2-sol (high)',
    agy: 'gemini-4-neon-high'
  },
  repoUrl: 'https://github.com/lolyup/zed-dual-agent',
  resultsUrl: 'https://github.com/lolyup/zed-dual-agent/blob/main/eval/RESULTS.md',
  rawJsonUrl:
    'https://github.com/lolyup/zed-dual-agent/blob/main/eval/results/combined-6tasks-20261213.json'
};

export const benchmarkTasks: BenchmarkTaskSummary[] = [
  {
    taskId: 'packaging-1610-ipados',
    shortLabel: 'packaging #1610',
    repo: 'pypa/packaging#1610',
    tier: '1-routine',
    tierLabel: 'Tier 1 · Routine',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    note: 'All 3 passed. codex-solo finished fastest (96.6s, 3 lines, 16.7k uncached tokens) vs. dual-agent (140.1s, 2 delegations, 126.2k).'
  },
  {
    taskId: 'starlette-3783-config-cast',
    shortLabel: 'starlette #3783',
    repo: 'encode/starlette#3783',
    tier: '1-routine',
    tierLabel: 'Tier 1 · Routine',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    note: 'All 3 passed. codex-solo and dual-agent both wrote 18-line patches; agy-solo edited 47 lines.'
  },
  {
    taskId: 'black-5812-non-table-project',
    shortLabel: 'black #5812',
    repo: 'psf/black#5812',
    tier: '1-routine',
    tierLabel: 'Tier 1 · Routine',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    note: 'All 3 passed. dual-agent finished fastest here (219.9s) while spending 3.3x codex-solo uncached tokens (154.5k vs. 46.8k).'
  },
  {
    taskId: 'pytest-15418-patch-multiple-fixtures',
    shortLabel: 'pytest #15418',
    repo: 'pytest-dev/pytest#15418',
    tier: '3-internals',
    tierLabel: 'Tier 3 · Internals',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    note: 'All 3 passed hidden grading (3/3). agy-solo finished in 371.2s with a 236-line diff; codex-solo (67 lines) and dual-agent (68 lines) both hit 600s running pytest’s full self-suite.'
  },
  {
    taskId: 'urllib3-5344-decoding-mode-switch',
    shortLabel: 'urllib3 #5344',
    repo: 'urllib3/urllib3#5344',
    tier: '3-internals',
    tierLabel: 'Tier 3 · Internals',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    note: 'Only failure in the study: agy-solo timed out at 600s with a 203-line diff and failed 2 of 214 hidden tests. codex-solo (341.1s, 34 lines) and dual-agent (402.1s, 42 lines) passed 214/214.'
  },
  {
    taskId: 'urllib3-5315-gzip-multimember-bounded',
    shortLabel: 'urllib3 #5315',
    repo: 'urllib3/urllib3#5315',
    tier: '3-internals',
    tierLabel: 'Tier 3 · Internals',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    note: 'All 3 passed 114/114 hidden tests. codex-solo finished faster (452.1s, 112.9k tokens) than dual-agent (513.5s, 283.4k tokens); agy-solo hit the 600s limit after writing an 18-line passing patch.'
  }
];

export const benchmarkRuns: BenchmarkRun[] = [
  // packaging-1610-ipados
  {
    taskId: 'packaging-1610-ipados',
    shortLabel: 'packaging #1610',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'pypa/packaging#1610',
    arm: 'codex-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 96.6,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 3,
    delegations: 0,
    uncachedTokens: 16668,
    partialTokens: false,
    codexOutputTok: 1263,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'packaging-1610-ipados',
    shortLabel: 'packaging #1610',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'pypa/packaging#1610',
    arm: 'dual-agent',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 140.1,
    timedOut: false,
    filesChanged: 3,
    linesChanged: 11,
    delegations: 2,
    uncachedTokens: 126213,
    partialTokens: false,
    codexOutputTok: 3264,
    agyOutputTok: 5982,
    agyThinkingTok: 3778,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'packaging-1610-ipados',
    shortLabel: 'packaging #1610',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'pypa/packaging#1610',
    arm: 'agy-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 219.2,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 34,
    delegations: 0,
    uncachedTokens: 105320,
    partialTokens: false,
    codexOutputTok: 0,
    agyOutputTok: 8690,
    agyThinkingTok: 5380,
    webLeak: false,
    venvMutated: false
  },

  // starlette-3783-config-cast
  {
    taskId: 'starlette-3783-config-cast',
    shortLabel: 'starlette #3783',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'encode/starlette#3783',
    arm: 'codex-solo',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 155.4,
    timedOut: false,
    filesChanged: 3,
    linesChanged: 18,
    delegations: 0,
    uncachedTokens: 36565,
    partialTokens: false,
    codexOutputTok: 5119,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'starlette-3783-config-cast',
    shortLabel: 'starlette #3783',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'encode/starlette#3783',
    arm: 'dual-agent',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 139.6,
    timedOut: false,
    filesChanged: 3,
    linesChanged: 18,
    delegations: 1,
    uncachedTokens: 91250,
    partialTokens: false,
    codexOutputTok: 4327,
    agyOutputTok: 5530,
    agyThinkingTok: 3845,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'starlette-3783-config-cast',
    shortLabel: 'starlette #3783',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'encode/starlette#3783',
    arm: 'agy-solo',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 115.7,
    timedOut: false,
    filesChanged: 3,
    linesChanged: 47,
    delegations: 0,
    uncachedTokens: 76163,
    partialTokens: false,
    codexOutputTok: 0,
    agyOutputTok: 8756,
    agyThinkingTok: 5437,
    webLeak: false,
    venvMutated: false
  },

  // black-5812-non-table-project
  {
    taskId: 'black-5812-non-table-project',
    shortLabel: 'black #5812',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'psf/black#5812',
    arm: 'codex-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 319.2,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 6,
    delegations: 0,
    uncachedTokens: 46847,
    partialTokens: false,
    codexOutputTok: 2961,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'black-5812-non-table-project',
    shortLabel: 'black #5812',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'psf/black#5812',
    arm: 'dual-agent',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 219.9,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 8,
    delegations: 1,
    uncachedTokens: 154467,
    partialTokens: false,
    codexOutputTok: 5327,
    agyOutputTok: 13965,
    agyThinkingTok: 10382,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'black-5812-non-table-project',
    shortLabel: 'black #5812',
    tier: '1-routine',
    tierLabel: 'Tier 1',
    repo: 'psf/black#5812',
    arm: 'agy-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: null,
    hiddenFailCount: null,
    seconds: 230.2,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 13,
    delegations: 0,
    uncachedTokens: 102494,
    partialTokens: false,
    codexOutputTok: 0,
    agyOutputTok: 15153,
    agyThinkingTok: 12220,
    webLeak: false,
    venvMutated: false
  },

  // pytest-15418-patch-multiple-fixtures
  {
    taskId: 'pytest-15418-patch-multiple-fixtures',
    shortLabel: 'pytest #15418',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'pytest-dev/pytest#15418',
    arm: 'codex-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 3,
    hiddenFailCount: 0,
    seconds: 600.0,
    timedOut: true,
    filesChanged: 3,
    linesChanged: 67,
    delegations: 0,
    uncachedTokens: 0,
    partialTokens: true,
    codexOutputTok: 0,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'pytest-15418-patch-multiple-fixtures',
    shortLabel: 'pytest #15418',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'pytest-dev/pytest#15418',
    arm: 'dual-agent',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 3,
    hiddenFailCount: 0,
    seconds: 600.0,
    timedOut: true,
    filesChanged: 2,
    linesChanged: 68,
    delegations: 1,
    uncachedTokens: 111818,
    partialTokens: true,
    codexOutputTok: 0,
    agyOutputTok: 22036,
    agyThinkingTok: 17508,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'pytest-15418-patch-multiple-fixtures',
    shortLabel: 'pytest #15418',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'pytest-dev/pytest#15418',
    arm: 'agy-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 3,
    hiddenFailCount: 0,
    seconds: 371.2,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 236,
    delegations: 0,
    uncachedTokens: 166606,
    partialTokens: false,
    codexOutputTok: 0,
    agyOutputTok: 31185,
    agyThinkingTok: 23015,
    webLeak: false,
    venvMutated: false
  },

  // urllib3-5344-decoding-mode-switch
  {
    taskId: 'urllib3-5344-decoding-mode-switch',
    shortLabel: 'urllib3 #5344',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5344',
    arm: 'codex-solo',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: true,
    hiddenPassCount: 214,
    hiddenFailCount: 0,
    seconds: 341.1,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 34,
    delegations: 0,
    uncachedTokens: 73841,
    partialTokens: false,
    codexOutputTok: 7762,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'urllib3-5344-decoding-mode-switch',
    shortLabel: 'urllib3 #5344',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5344',
    arm: 'dual-agent',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: true,
    hiddenPassCount: 214,
    hiddenFailCount: 0,
    seconds: 402.1,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 42,
    delegations: 1,
    uncachedTokens: 230427,
    partialTokens: false,
    codexOutputTok: 9463,
    agyOutputTok: 12808,
    agyThinkingTok: 10626,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'urllib3-5344-decoding-mode-switch',
    shortLabel: 'urllib3 #5344',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5344',
    arm: 'agy-solo',
    armOrder: 'dual-agent -> agy-solo -> codex-solo',
    fullPass: false,
    hiddenPassCount: 212,
    hiddenFailCount: 2,
    seconds: 600.0,
    timedOut: true,
    filesChanged: 2,
    linesChanged: 203,
    delegations: 0,
    uncachedTokens: 0,
    partialTokens: true,
    codexOutputTok: 0,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },

  // urllib3-5315-gzip-multimember-bounded
  {
    taskId: 'urllib3-5315-gzip-multimember-bounded',
    shortLabel: 'urllib3 #5315',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5315',
    arm: 'codex-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 114,
    hiddenFailCount: 0,
    seconds: 452.1,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 32,
    delegations: 0,
    uncachedTokens: 112875,
    partialTokens: false,
    codexOutputTok: 9998,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'urllib3-5315-gzip-multimember-bounded',
    shortLabel: 'urllib3 #5315',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5315',
    arm: 'dual-agent',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 114,
    hiddenFailCount: 0,
    seconds: 513.5,
    timedOut: false,
    filesChanged: 2,
    linesChanged: 26,
    delegations: 1,
    uncachedTokens: 283415,
    partialTokens: false,
    codexOutputTok: 15302,
    agyOutputTok: 32790,
    agyThinkingTok: 30181,
    webLeak: false,
    venvMutated: false
  },
  {
    taskId: 'urllib3-5315-gzip-multimember-bounded',
    shortLabel: 'urllib3 #5315',
    tier: '3-internals',
    tierLabel: 'Tier 3',
    repo: 'urllib3/urllib3#5315',
    arm: 'agy-solo',
    armOrder: 'agy-solo -> dual-agent -> codex-solo',
    fullPass: true,
    hiddenPassCount: 114,
    hiddenFailCount: 0,
    seconds: 600.0,
    timedOut: true,
    filesChanged: 1,
    linesChanged: 18,
    delegations: 0,
    uncachedTokens: 0,
    partialTokens: true,
    codexOutputTok: 0,
    agyOutputTok: 0,
    agyThinkingTok: 0,
    webLeak: false,
    venvMutated: false
  }
];
