import { cn } from '../../lib/cn';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  meta?: string;
}

export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'flex sm:inline-flex w-full sm:w-auto items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1 overflow-x-auto max-w-full',
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex flex-1 sm:flex-initial justify-center items-center gap-2 rounded-md min-h-[44px] sm:min-h-0 px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
              isActive
                ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <span>{item.label}</span>
            {item.meta ? (
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                )}
              >
                {item.meta}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
