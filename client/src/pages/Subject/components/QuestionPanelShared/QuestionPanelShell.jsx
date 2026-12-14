import React from 'react';
import KeyboardShortcutHint from './KeyboardShortcutHint';

export default function QuestionPanelShell({
  children,
  containerRef,
  footerLabels,
  isNextDisabled,
  isPreviousDisabled,
  onNext,
  onPrevious,
  showMarkShortcut = false,
}) {
  return (
    <section
      ref={containerRef}
      className="aura-surface-panel col-span-12 flex min-h-[520px] min-w-0 flex-col rounded-2xl lg:col-span-6"
    >
      <div className="min-w-0 flex-grow p-6">{children}</div>
      <div className="flex items-center justify-between gap-2 border-t border-gray-200 p-4 dark:border-gray-700">
        <button
          onClick={onPrevious}
          disabled={isPreviousDisabled}
          className="aura-button aura-button-subtle px-5 text-sm"
          type="button"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span className="hidden sm:inline">{footerLabels.previous}</span>
        </button>

        <KeyboardShortcutHint showMarkShortcut={showMarkShortcut} />

        <button
          onClick={onNext}
          disabled={isNextDisabled}
          className="aura-button aura-button-primary px-5 text-sm"
          type="button"
        >
          <span className="hidden sm:inline">{footerLabels.next}</span>
          <span className="material-symbols-outlined text-base">
            arrow_forward
          </span>
        </button>
      </div>
    </section>
  );
}
