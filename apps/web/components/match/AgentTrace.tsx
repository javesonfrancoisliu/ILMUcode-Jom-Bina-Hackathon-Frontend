import { AlertTriangle, CheckCircle2, Clock, Loader2, SkipForward } from 'lucide-react'

interface StepItem {
  label: string
  state: 'pending' | 'running' | 'done' | 'skipped' | 'failed'
}

export function AgentTrace({ steps }: { steps: StepItem[] }) {
  return (
    <section
      className="bg-charcoal text-on-charcoal rounded-xl p-2xl sm:p-3xl shadow-card space-y-xl max-w-2xl mx-auto"
      aria-live="polite"
    >
      <div className="space-y-sm">
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-mint text-on-mint text-label-md">
          <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Matching in progress
        </span>
        <h2 className="font-display text-headline-lg text-on-charcoal">
          Composing your three bundles
        </h2>
      </div>

      <div
        className="w-full h-2.5 rounded-full bg-on-charcoal/20 overflow-hidden"
        role="progressbar"
        aria-label="Matching in progress"
      >
        <div className="h-full w-1/2 rounded-full bg-mint animate-pulse motion-reduce:animate-none" />
      </div>

      <ul className="space-y-md">
        {steps.map((step) => {
          const isRunning = step.state === 'running'
          const isDone = step.state === 'done'
          const isFailed = step.state === 'failed'
          const isSkipped = step.state === 'skipped'

          return (
            <li
              key={step.label}
              className={`flex items-center justify-between p-md rounded-lg ${
                isRunning
                  ? 'border border-mint bg-on-primary/15'
                  : 'bg-on-primary/10'
              }`}
            >
              <div className="flex items-center gap-md">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-mint shrink-0" aria-hidden="true" />
                ) : isRunning ? (
                  <Loader2 className="w-5 h-5 text-mint animate-spin shrink-0" aria-hidden="true" />
                ) : isFailed ? (
                  <AlertTriangle className="w-5 h-5 text-coral shrink-0" aria-hidden="true" />
                ) : isSkipped ? (
                  <SkipForward className="w-5 h-5 text-mint/70 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-5 h-5 text-mint/70 shrink-0" aria-hidden="true" />
                )}
                <span className="text-title-md text-on-charcoal">{step.label}</span>
              </div>
              <span className="text-label-md text-mint capitalize">{step.state}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
