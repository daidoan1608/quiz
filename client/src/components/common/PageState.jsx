import React from 'react';

const LoadingLabelPill = ({ label }) =>
  label ? (
    <div className="mb-6 flex items-center">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--aura-border)]/70 bg-[var(--aura-surface)] px-4 py-1.5 text-sm font-medium text-[var(--aura-muted)] shadow-sm">
        <span className="aura-loading-spinner aura-loading-spinner--sm shrink-0" />
        <span>{label}</span>
      </div>
    </div>
  ) : null;

export const PageLoadingState = ({
  className = '',
  label,
  minHeightClassName = 'min-h-[60vh]',
  type = 'cards', // 'cards' | 'list' | 'profile' | 'spinner'
}) => {
  if (type === 'spinner') {
    return (
      <div
        className={`aura-page-transition flex w-full items-center justify-center px-4 ${minHeightClassName} ${className}`}
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)]/90 px-8 py-6 shadow-sm backdrop-blur-sm">
          <div className="relative flex items-center justify-center">
            <div className="aura-loading-spinner" />
            <span className="absolute h-2 w-2 rounded-full bg-primary/70 animate-pulse" />
          </div>
          {label && (
            <p className="text-sm font-medium text-[var(--aura-muted)]">
              {label}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`aura-page-transition mx-auto w-full max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8 ${className}`}
      role="status"
      aria-live="polite"
    >
      <LoadingLabelPill label={label} />

      {type === 'profile' ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)] p-6 shadow-sm">
              <div className="flex flex-col items-center gap-3">
                <div className="h-24 w-24 rounded-full aura-shimmer-bg" />
                <div className="h-5 w-36 rounded-md aura-shimmer-bg" />
                <div className="h-3.5 w-44 rounded-md aura-shimmer-bg" />
                <div className="h-6 w-20 rounded-full aura-shimmer-bg" />
              </div>
              <div className="mt-6 space-y-2.5 border-t border-[var(--aura-border)]/50 pt-4">
                <div className="h-10 w-full rounded-xl aura-shimmer-bg" />
                <div className="h-10 w-full rounded-xl aura-shimmer-bg" />
                <div className="h-10 w-full rounded-xl aura-shimmer-bg" />
              </div>
            </div>
          </div>
          <div className="md:col-span-8 lg:col-span-9">
            <div className="rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)] p-6 shadow-sm space-y-6">
              <div className="h-7 w-48 rounded-lg aura-shimmer-bg" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2 rounded-xl border border-[var(--aura-border)]/40 p-4">
                    <div className="h-3.5 w-24 rounded aura-shimmer-bg" />
                    <div className="h-5 w-3/4 rounded aura-shimmer-bg" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : type === 'list' ? (
        <div className="space-y-3.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)] p-4 shadow-sm"
            >
              <div className="flex flex-1 items-center gap-3.5">
                <div className="h-11 w-11 shrink-0 rounded-xl aura-shimmer-bg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/5 rounded-md aura-shimmer-bg" />
                  <div className="h-3.5 w-3/5 rounded-md aura-shimmer-bg" />
                </div>
              </div>
              <div className="h-9 w-24 shrink-0 rounded-xl aura-shimmer-bg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)] p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl aura-shimmer-bg" />
                <div className="h-6 w-20 rounded-full aura-shimmer-bg" />
              </div>
              <div className="space-y-2.5">
                <div className="h-5 w-4/5 rounded-md aura-shimmer-bg" />
                <div className="h-3.5 w-full rounded-md aura-shimmer-bg" />
                <div className="h-3.5 w-2/3 rounded-md aura-shimmer-bg" />
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[var(--aura-border)]/40 pt-4">
                <div className="h-4 w-24 rounded-md aura-shimmer-bg" />
                <div className="h-8 w-20 rounded-lg aura-shimmer-bg" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const SectionLoadingState = ({
  className = '',
  label,
  minHeightClassName = 'min-h-40',
  type = 'line', // 'line' | 'spinner'
}) => (
  <div className={`w-full ${className}`} role="status" aria-live="polite">
    {type === 'line' ? (
      <div className="space-y-3 p-4">
        {label && (
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[var(--aura-muted)]">
            <span className="aura-loading-spinner aura-loading-spinner--sm shrink-0" />
            <span>{label}</span>
          </div>
        )}
        <div className="h-3.5 w-full rounded-md aura-shimmer-bg" />
        <div className="h-3.5 w-5/6 rounded-md aura-shimmer-bg" />
        <div className="h-3.5 w-2/3 rounded-md aura-shimmer-bg" />
      </div>
    ) : (
      <div className={`flex ${minHeightClassName} items-center justify-center`}>
        <div className="flex flex-col items-center gap-3 text-[var(--aura-muted)]">
          <div className="aura-loading-spinner !h-8 !w-8" />
          {label && <p className="text-sm font-medium">{label}</p>}
        </div>
      </div>
    )}
  </div>
);

const ERROR_TONE_CLASSES = {
  network: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  timeout: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  not_found: 'bg-[var(--aura-primary-soft)] text-primary',
  forbidden: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  unauthorized: 'bg-[var(--aura-primary-soft)] text-primary',
  server: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  unknown: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
};

export const PageErrorState = ({
  actions,
  backLabel = 'Quay lại',
  className = '',
  description,
  error,
  icon,
  onBack,
  onRetry,
  retryLabel = 'Thử lại',
  title,
}) => {
  const structuredError =
    error && typeof error === 'object' ? error : null;
  const resolvedKind = structuredError?.kind || 'unknown';
  const resolvedIcon = icon || structuredError?.icon || 'error';
  const resolvedTitle = title || structuredError?.title || 'Không thể tải dữ liệu';
  const resolvedDescription =
    description ||
    structuredError?.message ||
    (typeof error === 'string' ? error : '');
  const canRetry =
    typeof onRetry === 'function' &&
    (structuredError ? structuredError.canRetry !== false : true);
  const iconTone =
    ERROR_TONE_CLASSES[resolvedKind] || ERROR_TONE_CLASSES.unknown;

  return (
    <section
      className={`aura-surface-panel p-6 sm:p-8 text-center ${className}`}
      role="alert"
    >
      <div
        className={`mx-auto flex size-12 items-center justify-center rounded-full ${iconTone}`}
      >
        <span className="material-symbols-outlined">{resolvedIcon}</span>
      </div>
      {resolvedTitle && (
        <h1 className="mt-4 text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          {resolvedTitle}
        </h1>
      )}
      {resolvedDescription && (
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-gray-600 dark:text-gray-300">
          {resolvedDescription}
        </p>
      )}
      {(actions || canRetry || onBack) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="aura-button aura-button-primary px-5 text-sm"
            >
              <span className="material-symbols-outlined text-lg">refresh</span>
              <span>{retryLabel}</span>
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="aura-button aura-button-subtle px-5 text-sm"
            >
              <span className="material-symbols-outlined text-lg">arrow_back</span>
              <span>{backLabel}</span>
            </button>
          )}
          {actions}
        </div>
      )}
    </section>
  );
};

const EmptyIllustration = () => (
  <svg
    className="mb-4 h-24 w-24 text-gray-300 dark:text-gray-600"
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="60" cy="60" r="48" fill="currentColor" fillOpacity="0.04" />
    <path
      d="M38 35H72C74.2091 35 76 36.7909 76 39V77C76 79.2091 74.2091 81 72 81H38C35.7909 81 34 79.2091 34 77V39C34 36.7909 35.7909 35 38 35Z"
      fill="currentColor"
      fillOpacity="0.08"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M48 45H82C84.2091 45 86 46.7909 86 49V87C86 89.2091 84.2091 91 82 91H48C45.7909 91 44 89.2091 44 87V49C44 46.7909 45.7909 45 48 45Z"
      fill="var(--aura-surface, #ffffff)"
      stroke="var(--aura-primary, currentColor)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="52" y1="57" x2="78" y2="57" stroke="var(--aura-border, currentColor)" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="52" y1="67" x2="70" y2="67" stroke="var(--aura-border, currentColor)" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="52" y1="77" x2="74" y2="77" stroke="var(--aura-border, currentColor)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M96 36L98 40L102 42L98 44L96 48L94 44L90 42L94 40L96 36Z" fill="var(--aura-primary, currentColor)" opacity="0.6" />
    <circle cx="24" cy="76" r="3" fill="var(--aura-primary, currentColor)" opacity="0.4" />
  </svg>
);

export const PageEmptyState = ({
  action,
  className = '',
  description,
  icon,
  title,
}) => (
  <div className={`aura-empty-state p-8 ${className}`}>
    {icon && icon !== 'inbox' ? (
      <span className="material-symbols-outlined aura-empty-state__icon mb-4">
        {icon}
      </span>
    ) : (
      <EmptyIllustration />
    )}
    {title && <h3 className="aura-empty-state__title text-lg">{title}</h3>}
    {description && (
      <p className="aura-empty-state__description text-sm">{description}</p>
    )}
    {action}
  </div>
);
