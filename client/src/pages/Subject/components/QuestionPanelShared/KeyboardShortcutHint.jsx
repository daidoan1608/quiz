import React, { useEffect, useRef, useState } from 'react';

const BASE_SHORTCUTS = [
  { keys: '1–4 / A–D', label: 'Chọn đáp án' },
  { keys: '← / →', label: 'Chuyển câu trước / sau' },
  { keys: 'Enter', label: 'Xác nhận / Câu tiếp' },
];

export default function KeyboardShortcutHint({ showMarkShortcut = false }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleToggle = (event) => {
      if (event.key === '?' && !event.ctrlKey && !event.altKey && !event.metaKey) {
        if (document.querySelector('[role="dialog"]')) {
          return;
        }
        const target = event.target;
        if (
          target instanceof HTMLElement &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
            target.isContentEditable ||
            target.closest('[role="dialog"]'))
        ) {
          return;
        }
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape' && open) {
        setOpen(false);
      }
    };

    const handleOutsideClick = (event) => {
      if (
        open &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleToggle);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('keydown', handleToggle);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [open]);

  const shortcuts = showMarkShortcut
    ? [...BASE_SHORTCUTS, { keys: 'F / M', label: 'Đánh dấu câu hỏi' }]
    : BASE_SHORTCUTS;

  return (
    <div ref={containerRef} className="relative hidden md:inline-flex">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        title="Phím tắt bàn phím (?)"
      >
        <span className="material-symbols-outlined text-base">keyboard</span>
        <span>Phím tắt</span>
      </button>

      {open && (
        <div className="absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border border-[var(--aura-border)] bg-[var(--aura-surface)] p-3.5 shadow-lg">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--aura-border)]/70 pb-2">
            <span className="text-xs font-bold text-gray-900 dark:text-white">
              Phím tắt bàn phím
            </span>
            <kbd className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
              ?
            </kbd>
          </div>
          <ul className="space-y-1.5 text-xs">
            {shortcuts.map((item) => (
              <li
                key={item.keys}
                className="flex items-center justify-between gap-2 text-gray-600 dark:text-gray-300"
              >
                <span>{item.label}</span>
                <kbd className="shrink-0 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
                  {item.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
