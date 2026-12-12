import { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  valueLabel?: string;
  onChange: (value: number) => void;
  className?: string;
}

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  valueLabel,
  onChange,
  className,
}: SliderFieldProps) {
  const id = useId();
  const clamp = (v: number) =>
    Math.min(max, Math.max(min, Math.round(v * 10) / 10));

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-medium text-[var(--text-secondary)] truncate"
        >
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
          {valueLabel ?? `${value}${unit}`}
        </span>
      </div>
      <div className="flex items-center gap-2.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="inline-flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        </button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2.5 sm:h-2 w-full appearance-none rounded-full bg-[var(--surface-subtle)] accent-[var(--accent)] cursor-pointer"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="inline-flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
