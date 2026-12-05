import { CheckCircle2, Terminal, Bot, Mic } from 'lucide-react';

const HERO_HEATMAP = [
  0, 1, 2, 1, 3, 2, 4, 2, 1, 3, 5, 4, 1, 2, 0, 2, 4, 3, 2, 1, 3, 4, 3, 5, 0, 1, 3, 2, 2, 4, 5, 3, 2,
  3, 4, 2, 1, 0, 2, 3, 4, 2, 3, 4, 5, 2, 3, 4,
];

const GATE_PALETTE = [
  'answered',
  'answered',
  'answered',
  'marked',
  'answered',
  'answered',
  'current',
  'unvisited',
  'answered',
  'unvisited',
  'marked',
  'unvisited',
];

/**
 * Rich, dual-theme product stage frame with staggered internal reveals.
 * Each mode ('dashboard' | 'coding' | 'gate' | 'ai') presents a distinct UI identity.
 */
export const ProductStageFrame = ({
  mode = 'dashboard',
  route = '/dashboard',
  compact = false,
  screenshotSrc = null,
  screenshotAlt = '',
  className = '',
}) => {
  return (
    <div
      data-preview-slot={mode}
      className={`rounded-2xl border border-surface-600/85 bg-card shadow-[var(--shadow-elevated)] overflow-hidden ${className}`}
    >
      {/* Minimal Architectural Frame Chrome */}
      <div
        className={`flex items-center justify-between gap-2 border-b border-surface-700 bg-navbar/75 ${
          compact ? 'px-3 py-1.5' : 'px-4 py-2.5'
        }`}
      >
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-surface-500/60" />
          <span className="w-2 h-2 rounded-full bg-surface-500/60" />
          <span className="w-2 h-2 rounded-full bg-surface-500/60" />
        </div>

        <span
          className={`font-mono text-surface-300 truncate ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          app.engineeros.local{route}
        </span>

        <span className="shrink-0 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-surface-400">
          Illustrative Preview
        </span>
      </div>

      {/* Viewport */}
      <div className="relative flex-1 md:aspect-[16/10] w-full bg-canvas overflow-hidden">
        {screenshotSrc ? (
          <img
            src={screenshotSrc}
            alt={screenshotAlt}
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top eos-panel-enter"
          />
        ) : (
          <div
            key={mode}
            className={`h-full w-full eos-panel-enter flex flex-col justify-between ${
              compact ? 'p-3 sm:p-3.5 lg:p-4' : 'p-4 sm:p-5 lg:p-6'
            }`}
          >
            {mode === 'dashboard' && <HeroDashboardStudio />}
            {mode === 'coding' && <CodingArenaPreview />}
            {mode === 'gate' && <GateExamPreview />}
            {mode === 'ai' && <AiAndInterviewPreview />}
          </div>
        )}
      </div>
    </div>
  );
};

function HeroDashboardStudio() {
  return (
    <div className="grid grid-cols-12 gap-4 h-full">
      {/* Faithful Sidebar Rail */}
      <aside className="hidden md:flex col-span-3 rounded-xl border border-surface-700 bg-sidebar p-3 flex-col justify-between eos-stage-stagger-1">
        <div className="space-y-1">
          <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-surface-400">
            Student OS
          </div>
          {[
            'Dashboard',
            'Academic Hub',
            'Coding Arena',
            'GATE CS/IT',
            'AI Assistant',
            'Mock Interviews',
            'Engineer Card',
          ].map((item, idx) => (
            <div
              key={item}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium truncate flex items-center gap-2 ${
                idx === 0
                  ? 'bg-brand-500/12 text-brand-700 dark:text-brand-400 border border-brand-500/25'
                  : 'text-surface-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  idx === 0 ? 'bg-brand-500' : 'bg-surface-600'
                }`}
              />
              <span className="truncate">{item}</span>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-surface-700 bg-card/70 px-2.5 py-2 text-[10px] font-mono text-surface-400">
          Demo Account · B.Tech CSE
        </div>
      </aside>

      {/* Main Rich Workspace Canvas */}
      <div className="col-span-12 md:col-span-9 flex flex-col justify-between gap-3.5 min-w-0">
        {/* Top Greeting & Snapshot Header */}
        <div className="rounded-xl border border-surface-700 bg-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 eos-stage-stagger-1">
          <div>
            <div className="text-sm sm:text-[15px] font-semibold text-surface-100">
              Engineering Command Center
            </div>
            <div className="text-[11px] text-surface-400">
              Daily priorities synced with coursework, coding &amp; GATE mocks
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="px-2 py-1 rounded bg-elevated border border-surface-700 text-surface-200">
              Sem 6 Active
            </span>
            <span className="px-2 py-1 rounded bg-brand-500/12 border border-brand-500/25 text-brand-700 dark:text-brand-400">
              Sample Telemetry
            </span>
          </div>
        </div>

        {/* Middle Band: Daily Focus Tasks + Weekly Balance Chart Silhouette */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 eos-stage-stagger-2">
          <div className="sm:col-span-7 rounded-xl border border-surface-700 bg-card p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="font-semibold text-surface-100">Today’s Focus</span>
              <span className="text-brand-700 dark:text-brand-400 tabular-nums">2 / 3 Done</span>
            </div>
            <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
              <div className="h-full w-2/3 rounded-full bg-brand-500" />
            </div>
            <ul className="space-y-1.5 text-[11px] sm:text-xs">
              <li className="flex items-center justify-between gap-2 text-surface-400 line-through">
                <span className="flex items-center gap-2 truncate">
                  <CheckCircle2
                    className="w-3.5 h-3.5 badge-compiler shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">Solve Two Sum · Hashing</span>
                </span>
                <span className="font-mono text-[10px]">DSA</span>
              </li>
              <li className="flex items-center justify-between gap-2 text-surface-400 line-through">
                <span className="flex items-center gap-2 truncate">
                  <CheckCircle2
                    className="w-3.5 h-3.5 badge-compiler shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">OS: Page Replacement Notes</span>
                </span>
                <span className="font-mono text-[10px]">Sem 6</span>
              </li>
              <li className="flex items-center justify-between gap-2 text-surface-100 font-medium">
                <span className="flex items-center gap-2 truncate">
                  <span className="w-3.5 h-3.5 rounded-full border border-brand-500 shrink-0" />
                  <span className="truncate">Attempt GATE CS Sectional</span>
                </span>
                <span className="font-mono text-[10px] text-brand-700 dark:text-brand-400">
                  Due
                </span>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-5 rounded-xl border border-surface-700 bg-card p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-surface-400">
              <span className="font-semibold text-surface-100">Weekly Balance</span>
              <span>Illustration</span>
            </div>
            <div className="space-y-2 text-[11px]">
              {[
                { label: 'Coding Arena', pct: '78%', color: 'bg-brand-500' },
                { label: 'Academic Units', pct: '64%', color: 'bg-compiler-500' },
                { label: 'GATE CS Prep', pct: '52%', color: 'bg-signal-500' },
              ].map(bar => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-surface-300">
                    <span>{bar.label}</span>
                    <span className="font-mono text-[10px] text-surface-400">{bar.pct}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar.color}`}
                      style={{ width: bar.pct }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Band: Full Heatmap Matrix + Subject Mastery */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 flex-1 min-h-0 eos-stage-stagger-3">
          <div className="sm:col-span-7 rounded-xl border border-surface-700 bg-card p-3.5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-surface-400">
              <span className="font-semibold text-surface-100">Consistency Heatmap</span>
              <span>Sample Rhythm</span>
            </div>
            <div className="hm-scope grid grid-cols-12 gap-1" aria-hidden="true">
              {HERO_HEATMAP.map((lvl, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded-[2.5px] hm-cell hm-level-${lvl}`}
                />
              ))}
            </div>
          </div>

          <div className="sm:col-span-5 rounded-xl border border-surface-700 bg-card p-3.5 flex flex-col justify-between gap-2">
            <div className="text-[11px] font-mono font-semibold text-surface-100">
              Subject Track
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-surface-300">
                <span className="truncate">Operating Systems</span>
                <span className="font-mono text-[10px] badge-compiler">Unit 4/5</span>
              </div>
              <div className="flex items-center justify-between text-surface-300">
                <span className="truncate">Database Systems</span>
                <span className="font-mono text-[10px] text-brand-700 dark:text-brand-400">
                  Unit 3/5
                </span>
              </div>
              <div className="flex items-center justify-between text-surface-300">
                <span className="truncate">Computer Networks</span>
                <span className="font-mono text-[10px] text-surface-400">Unit 2/5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CodingArenaPreview() {
  return (
    <div className="grid grid-cols-12 gap-4 h-full">
      <div className="hidden sm:flex col-span-5 rounded-xl border border-surface-700 bg-card p-4 flex-col justify-between eos-stage-stagger-1">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-semibold text-surface-100">Two Sum</span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-compiler-500/12 border border-compiler-500/25 badge-compiler">
              Easy
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-surface-400">
            <span className="px-2 py-0.5 rounded bg-elevated border border-surface-700">
              #Array
            </span>
            <span className="px-2 py-0.5 rounded bg-elevated border border-surface-700">
              #Hash-Table
            </span>
          </div>
          <p className="text-xs text-surface-300 leading-relaxed">
            Given an integer array <code className="font-mono text-surface-100">nums</code> and an
            integer <code className="font-mono text-surface-100">target</code>, return the indices
            of two elements summing to target.
          </p>
          <div className="rounded-lg border border-surface-700 bg-canvas p-3 font-mono text-[11px] text-surface-200 space-y-1">
            <div>Input: nums = [2, 7, 11, 15], target = 9</div>
            <div className="badge-compiler">Output: [0, 1]</div>
          </div>
        </div>

        <div className="pt-2 border-t border-surface-700 flex items-center justify-between font-mono text-[10px] text-surface-400">
          <span>Draft Auto-Saved</span>
          <span>O(n) Optimal</span>
        </div>
      </div>

      <div className="col-span-12 sm:col-span-7 flex flex-col gap-3 min-w-0">
        <div className="flex-1 rounded-xl border border-surface-700 bg-card overflow-hidden flex flex-col eos-stage-stagger-2">
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-surface-700 bg-navbar/60 font-mono text-[11px]">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-brand-500/12 text-brand-700 dark:text-brand-400 font-semibold">
                <Terminal className="w-3 h-3" aria-hidden="true" />
                solution.py
              </span>
              <span className="hidden md:inline text-surface-400">solution.cpp</span>
              <span className="hidden md:inline text-surface-400">Solution.java</span>
            </div>
            <span className="text-[10px] text-surface-400">Ctrl+Enter Run</span>
          </div>

          <pre className="p-4 font-mono text-[11px] sm:text-xs leading-relaxed text-surface-200 overflow-hidden flex-1">
            <code>{`def solve(nums, target):
  seen = {}
  for idx, val in enumerate(nums):
    diff = target - val
    if diff in seen:
      return [seen[diff], idx]
    seen[val] = idx`}</code>
          </pre>
        </div>

        <div className="rounded-xl border border-compiler-500/35 bg-compiler-500/10 px-4 py-2.5 flex items-center justify-between font-mono text-xs eos-stage-stagger-3">
          <span className="font-semibold badge-compiler">Sample Cases Passed (2 / 2)</span>
          <span className="text-[11px] text-surface-300">Hidden Suite Queued</span>
        </div>
      </div>
    </div>
  );
}

function GateExamPreview() {
  return (
    <div className="grid grid-cols-12 gap-4 h-full">
      <div className="col-span-12 sm:col-span-8 rounded-xl border border-surface-700 bg-card p-4 flex flex-col justify-between gap-3 eos-stage-stagger-1">
        <div className="flex items-center justify-between border-b border-surface-700 pb-2.5 font-mono text-xs">
          <span className="text-brand-700 dark:text-brand-400 font-semibold">
            Q.07 · MSQ (+2 / 0)
          </span>
          <span className="px-2 py-0.5 rounded bg-elevated border border-surface-700 text-surface-200 tabular-nums">
            01:42:18 Remaining
          </span>
        </div>

        <p className="text-xs sm:text-sm font-medium text-surface-100 leading-relaxed">
          Which CPU scheduling policies guarantee bounded waiting time without indefinite starvation
          under multi-class workloads?
        </p>

        <div className="space-y-2 text-xs font-mono">
          {[
            'A. Round Robin with fixed time quantum',
            'B. Non-preemptive Shortest Job First',
            'C. Dynamic Priority with periodic aging',
          ].map((opt, idx) => (
            <div
              key={opt}
              className={`px-3 py-2 rounded-lg border flex items-center justify-between ${
                idx === 0 || idx === 2
                  ? 'border-brand-500/45 bg-brand-500/10 text-surface-100'
                  : 'border-surface-700 bg-canvas text-surface-300'
              }`}
            >
              <span className="truncate">{opt}</span>
              {(idx === 0 || idx === 2) && (
                <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 ml-2" />
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-surface-700 font-mono text-[10px]">
          <span className="text-surface-400">Mark for Review</span>
          <span className="px-2.5 py-1 rounded bg-brand-cta text-white font-semibold">
            Save &amp; Next
          </span>
        </div>
      </div>

      <div className="hidden sm:flex col-span-4 flex-col justify-between gap-3 eos-stage-stagger-2">
        <div className="rounded-xl border border-surface-700 bg-card p-3 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-surface-400">
            Question Palette
          </div>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] text-center">
            {GATE_PALETTE.map((state, idx) => {
              const cls =
                state === 'answered'
                  ? 'bg-compiler-500/20 border-compiler-500/40 badge-compiler'
                  : state === 'marked'
                    ? 'bg-alumni-500/20 border-alumni-500/40 text-alumni-500'
                    : state === 'current'
                      ? 'bg-brand-cta border-brand-cta text-white'
                      : 'bg-canvas border-surface-700 text-surface-400';
              return (
                <div key={idx} className={`py-1 rounded border font-semibold ${cls}`}>
                  {idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-surface-700 bg-card p-3 space-y-2 eos-stage-stagger-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-surface-400">
            Scientific Keypad
          </div>
          <div className="grid grid-cols-4 gap-1 font-mono text-[10px] text-center">
            {['ln', 'log', '√', '/', '7', '8', '9', '*', '4', '5', '6', '-'].map(k => (
              <div
                key={k}
                className="py-1 rounded bg-canvas border border-surface-700 text-surface-200"
              >
                {k}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AiAndInterviewPreview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full">
      {/* Grounded AI Academic Assistant */}
      <div className="md:col-span-6 rounded-xl border border-surface-700 bg-card p-4 flex flex-col justify-between gap-3 eos-stage-stagger-1">
        <div className="flex items-center justify-between border-b border-surface-700 pb-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-surface-100">
            <Bot className="w-4 h-4 text-brand-500" aria-hidden="true" />
            AI Study Assistant
          </span>
          <span className="font-mono text-[10px] badge-compiler">Syllabus Grounded</span>
        </div>

        <div className="space-y-2.5 flex-1">
          <div className="ml-auto max-w-[88%] rounded-xl rounded-br-sm bg-brand-cta text-white px-3 py-2 text-xs">
            Why does Belady’s Anomaly happen in FIFO page replacement?
          </div>

          <div className="rounded-xl rounded-bl-sm border border-surface-700 bg-canvas p-3 space-y-2 text-xs text-surface-200 leading-relaxed">
            <p>
              FIFO lacks the stack property: allocating extra page frames changes eviction order and
              can increase total page faults on cyclic workloads.
            </p>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 rounded bg-brand-500/12 border border-brand-500/25 text-brand-700 dark:text-brand-400">
              Cited: OS Unit 3 · Virtual Memory Notes
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-surface-700 bg-canvas px-3 py-1.5 font-mono text-[10px] text-surface-400">
          SSE streaming active · Ask follow-up...
        </div>
      </div>

      {/* Spoken Mock Interview Studio */}
      <div className="md:col-span-6 rounded-xl border border-surface-700 bg-card p-4 flex flex-col justify-between gap-3 eos-stage-stagger-2">
        <div className="flex items-center justify-between border-b border-surface-700 pb-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-surface-100">
            <Mic className="w-4 h-4 text-brand-500" aria-hidden="true" />
            Voice Mock Interview
          </span>
          <span className="font-mono text-[10px] text-brand-700 dark:text-brand-400">
            SDE-1 Track
          </span>
        </div>

        <div className="rounded-xl border border-surface-700 bg-canvas p-3.5 space-y-3 eos-stage-stagger-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-surface-400">
            Active Prompt · Turn 2 of 5
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-surface-100 leading-relaxed">
            “Walk through how you prevent race conditions when scaling background job queues.”
          </p>

          {/* Architectural Voice Waveform Bars */}
          <div className="flex items-center gap-1 pt-1" aria-hidden="true">
            {[10, 18, 26, 14, 24, 30, 16, 22, 12, 26, 18, 12].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-brand-500/75"
                style={{ height: `${h}px` }}
              />
            ))}
            <span className="ml-2 font-mono text-[10px] text-surface-400">
              Browser Web Speech API
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono text-[10px] text-center">
          {['Clarity', 'Technical Depth', 'Structure'].map(metric => (
            <div
              key={metric}
              className="rounded-lg border border-surface-700 bg-canvas py-1.5 px-2 text-surface-300"
            >
              {metric}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
