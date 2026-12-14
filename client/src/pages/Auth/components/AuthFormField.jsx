import React, { useState } from 'react';

export function AuthFormField({
  autoComplete,
  className = 'mb-4',
  error,
  icon,
  inputClassName = '',
  name,
  onChange,
  placeholder,
  type = 'text',
  value = '',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={className}>
      <div className="relative flex items-center">
        {icon && (
          <span className="auth-input-icon pointer-events-none absolute left-3.5 flex items-center text-lg">
            {typeof icon === 'string' ? (
              <span className="material-symbols-outlined text-[20px]">
                {icon}
              </span>
            ) : (
              icon
            )}
          </span>
        )}

        <input
          autoComplete={autoComplete}
          className={`aura-input w-full py-2.5 text-sm sm:text-base ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-11' : 'pr-3.5'} ${
            error ? '!border-red-500 focus:!border-red-500' : ''
          } ${inputClassName}`}
          name={name}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          type={inputType}
          value={value ?? ''}
        />

        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-1.5 flex size-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:text-primary dark:text-gray-400"
          >
            <span className="material-symbols-outlined text-[20px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
