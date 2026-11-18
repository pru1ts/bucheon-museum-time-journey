export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div className="w-full">
      {label && <div className="mb-1 text-base font-bold">{label}</div>}
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, value * 100)}%` }} />
      </div>
    </div>
  );
}

export function StepDots({ step, total, labels }: { step: number; total: number; labels: string[] }) {
  return (
    <ol className="flex w-full justify-between gap-1">
      {Array.from({ length: total }, (_, i) => (
        <li key={i} className="flex flex-1 flex-col items-center gap-1">
          <span className={`step-dot flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold ${i + 1 === step ? "step-current" : i + 1 < step ? "step-done" : "border-border bg-card text-muted-foreground"}`}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className={`w-full text-center text-xs ${i + 1 === step ? "font-bold text-foreground" : "text-muted-foreground"}`}>{labels[i]}</span>
        </li>
      ))}
    </ol>
  );
}
