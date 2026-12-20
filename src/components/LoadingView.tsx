import { BarChart3, CheckCircle2, FileCheck2, Film, MessageSquare, SearchCheck } from 'lucide-react';

interface LoadingViewProps {
  label: string;
  stageIndex: number;
  isLive: boolean;
  onCancel: () => void;
}

const STAGES = [
  { label: 'Finding reviews', icon: SearchCheck },
  { label: 'Gathering audience opinions', icon: MessageSquare },
  { label: 'Analysing sentiment', icon: BarChart3 },
  { label: 'Preparing the verdict', icon: FileCheck2 },
];

export function LoadingView({ label, stageIndex, isLive, onCancel }: LoadingViewProps) {
  const clampedStage = Math.max(0, Math.min(3, stageIndex));

  return (
    <section
      aria-live="polite"
      className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 flex flex-col gap-6 md:gap-8"
    >
      <div className="bg-surface border border-border rounded-xl p-6 md:p-8 flex flex-col gap-5 md:gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-secondary-text">
              {isLive ? 'SEARCHING PUBLIC REVIEWS' : 'PREPARING AUDIENCE DIGEST'}
            </span>
            <h1 className="font-display font-semibold text-[26px] leading-8 md:text-[36px] md:leading-[42px] tracking-[-0.6px] text-primary-text">
              {label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <span className="font-mono text-xs sm:text-[13px] text-on-primary-sage bg-primary-sage border border-border px-3.5 py-1.5 rounded-full tabular-nums whitespace-nowrap">
              STAGE {clampedStage + 1} OF 4
            </span>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-1.5 rounded-full bg-surface border border-border font-label text-[13px] font-medium text-primary-text hover:bg-butter-yellow transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          {STAGES.map((stage, idx) => {
            const isDone = idx < clampedStage;
            const isActive = idx === clampedStage;
            const StageIcon = isDone ? CheckCircle2 : stage.icon;

            const cardClass = isDone
              ? 'bg-primary-sage border-border text-on-primary-sage'
              : isActive
                ? 'bg-butter-yellow border-primary-text text-on-butter-yellow'
                : 'bg-background border-border text-on-background';

            const statusText = isDone ? 'DONE' : isActive ? 'ACTIVE' : 'NEXT';

            return (
              <div
                key={stage.label}
                className={`p-3 sm:p-4 rounded-lg border flex items-center justify-between gap-2 transition-colors duration-150 ${cardClass}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <StageIcon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="font-label text-[13px] font-medium truncate">{stage.label}</span>
                </div>
                <span className="font-mono text-xs shrink-0 tabular-nums">{statusText}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editorial Two-Column Skeleton Matching Results Layout */}
      <div
        aria-label="Loading movie analysis layout"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
      >
        {/* Desktop Poster Skeleton */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-6">
          <div className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-4">
            <div className="w-full aspect-[2/3] rounded-lg bg-primary-sage border border-border flex items-center justify-center">
              <Film className="w-12 h-12 text-on-primary-sage opacity-60" aria-hidden="true" />
            </div>
            <div className="h-6 w-2/3 rounded-sm bg-primary-sage" />
            <div className="h-4 w-1/2 rounded-sm bg-background" />
          </div>
          <div className="bg-powder-blue border border-border rounded-xl p-6 flex flex-col gap-2">
            <div className="h-4 w-1/2 rounded-sm bg-surface" />
            <div className="h-4 w-full rounded-sm bg-surface" />
          </div>
        </aside>

        {/* Mobile Compact Poster Skeleton */}
        <div className="lg:hidden flex items-center gap-4 bg-surface border border-border rounded-xl p-4">
          <div className="w-20 h-28 rounded-lg bg-primary-sage border border-border shrink-0 flex items-center justify-center">
            <Film className="w-8 h-8 text-on-primary-sage opacity-60" aria-hidden="true" />
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-5 w-3/4 rounded-sm bg-primary-sage" />
            <div className="h-4 w-1/2 rounded-sm bg-background" />
            <div className="h-4 w-1/3 rounded-sm bg-background" />
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4 lg:gap-6">
          <div className="bg-surface border border-border rounded-xl p-6 md:p-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="h-9 sm:h-11 w-28 sm:w-40 rounded-full bg-butter-yellow border border-border" />
              <div className="h-4 sm:h-5 w-24 sm:w-32 rounded-sm bg-background" />
            </div>
            <div className="h-5 sm:h-6 w-full rounded-sm bg-background" />
            <div className="h-5 sm:h-6 w-5/6 rounded-sm bg-background" />
          </div>

          <div className="hidden lg:flex bg-surface border border-border rounded-xl p-6 flex-col gap-4">
            <div className="h-5 w-48 rounded-sm bg-background" />
            <div className="h-4 w-full rounded-full bg-primary-sage" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
            <div className="bg-primary-sage border border-border rounded-xl p-6 flex flex-col gap-2">
              <div className="h-5 w-40 rounded-sm bg-surface" />
              <div className="h-4 w-full rounded-sm bg-surface" />
              <div className="h-4 w-5/6 rounded-sm bg-surface" />
            </div>
            <div className="hidden md:flex bg-soft-blush border border-border rounded-xl p-6 flex-col gap-2">
              <div className="h-5 w-40 rounded-sm bg-surface" />
              <div className="h-4 w-full rounded-sm bg-surface" />
              <div className="h-4 w-4/5 rounded-sm bg-surface" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
