import React from 'react';

const buildPageItems = (current, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  if (end < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);

  return pages;
};

export const Pagination = ({
  className = '',
  current = 1,
  onChange,
  pageSize = 10,
  total = 0,
}) => {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const pageItems = buildPageItems(current, totalPages);

  return (
    <nav
      aria-label="Phân trang"
      className={`inline-flex items-center gap-1.5 ${className}`}
    >
      <button
        type="button"
        aria-label="Trang trước"
        disabled={current <= 1}
        onClick={() => onChange(current - 1)}
        className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--aura-border)] bg-[var(--aura-surface)] text-gray-600 transition-colors hover:border-primary hover:bg-[var(--aura-primary-soft)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-45 dark:text-gray-300"
      >
        <span className="material-symbols-outlined text-lg">chevron_left</span>
      </button>

      {pageItems.map((item) =>
        typeof item === 'string' ? (
          <span
            key={item}
            className="inline-flex size-9 items-center justify-center text-sm text-gray-400 select-none"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === current ? 'page' : undefined}
            onClick={() => onChange(item)}
            className={`inline-flex size-9 items-center justify-center rounded-xl border text-sm font-semibold transition-colors ${
              item === current
                ? 'border-primary bg-primary text-on-primary shadow-sm'
                : 'border-[var(--aura-border)] bg-[var(--aura-surface)] text-gray-700 hover:border-primary hover:bg-[var(--aura-primary-soft)] hover:text-primary dark:text-gray-200'
            }`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        aria-label="Trang sau"
        disabled={current >= totalPages}
        onClick={() => onChange(current + 1)}
        className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--aura-border)] bg-[var(--aura-surface)] text-gray-600 transition-colors hover:border-primary hover:bg-[var(--aura-primary-soft)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-45 dark:text-gray-300"
      >
        <span className="material-symbols-outlined text-lg">chevron_right</span>
      </button>
    </nav>
  );
};
