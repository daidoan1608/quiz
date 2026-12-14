import React from 'react';

export const Tabs = ({
  className = '',
  items = [],
  onChange,
  value,
}) => (
  <div
    className={`flex flex-wrap gap-2 ${className}`}
    role="tablist"
  >
    {items.map((item) => {
      const isActive = item.key === value;
      return (
        <button
          key={item.key}
          aria-selected={isActive}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
            isActive
              ? 'bg-primary text-on-primary shadow-sm'
              : 'border border-[var(--aura-border)] bg-[var(--aura-surface)] text-gray-700 hover:border-primary/40 hover:text-primary dark:text-gray-200'
          }`}
          onClick={() => onChange(item.key)}
          role="tab"
          type="button"
        >
          {item.icon && (
            <span className="material-symbols-outlined text-base">
              {item.icon}
            </span>
          )}
          <span>{item.label}</span>
          {item.badge != null && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                isActive
                  ? 'bg-black/15 text-on-primary'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              {item.badge}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
