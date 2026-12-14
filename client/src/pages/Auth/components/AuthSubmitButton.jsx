import React from 'react';

export const AuthSubmitButton = ({
  children,
  className = '',
  disabled = false,
  loading = false,
  onClick,
  type = 'submit',
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    onClick={onClick}
    className={`aura-button aura-button-primary auth-primary-btn w-full h-12 rounded-xl font-semibold text-base ${className}`}
  >
    {loading && (
      <span
        className="aura-loading-spinner aura-loading-spinner--sm shrink-0 !border-current/30 !border-t-current"
        aria-hidden="true"
      />
    )}
    <span>{children}</span>
  </button>
);
