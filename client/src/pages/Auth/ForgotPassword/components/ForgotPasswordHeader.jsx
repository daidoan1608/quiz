import React from 'react';
import { forgotPasswordStepContent } from '../constants/forgotPasswordSteps';

export const ForgotPasswordHeader = ({ email, step }) => {
  const content = forgotPasswordStepContent[step];
  const description =
    step === 2 ? (
      <>
        Mã OTP đã gửi tới{' '}
        <b className="text-[var(--aura-text)] break-all">{email}</b>
      </>
    ) : (
      content?.description
    );

  return (
    <div className="text-center mb-8 space-y-2">
      <h2 className="auth-title text-2xl sm:text-3xl font-extrabold tracking-tight">
        {content?.title}
      </h2>

      {description && (
        <p
          className={`auth-subtitle text-sm ${step === 2 ? 'mt-2' : ''}`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
