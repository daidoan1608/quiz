import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

export const Modal = ({
  children,
  closeOnBackdrop = true,
  closeOnEscape = true,
  contentClassName = '',
  isOpen,
  onClose,
  size = 'md',
  zIndexClassName = 'z-[1100]',
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (closeOnEscape && event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeOnEscape, isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const dialog = (
    <div
      className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm`}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      role="presentation"
    >
      <div
        aria-modal="true"
        className={`relative w-full ${sizeClass} overflow-hidden rounded-2xl border border-[var(--aura-border)] bg-[var(--aura-surface)] text-[var(--aura-text)] shadow-[var(--aura-shadow-lg)] ${contentClassName}`}
        role="dialog"
      >
        {children}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(dialog, document.body)
    : dialog;
};
