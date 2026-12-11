import React from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { AntdThemeBridge } from 'components/common/AntdThemeBridge';
import { ForgotPasswordHeader } from './ForgotPasswordHeader';
import { ResetPasswordStep } from './ResetPasswordStep';
import { SendOtpStep } from './SendOtpStep';
import { VerifyOtpStep } from './VerifyOtpStep';

export const ForgotPasswordView = ({
  email,
  form,
  handleResetPassword,
  handleSendOtp,
  handleVerifyOtp,
  loading,
  navigate,
  otpValue,
  setOtpValue,
  step,
}) => (
  <AntdThemeBridge>
    <div className="auth-page min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="auth-card w-full max-w-md p-6 sm:p-10 rounded-3xl shadow-2xl">
        <ForgotPasswordHeader email={email} step={step} />

        {step === 1 && (
          <SendOtpStep
            form={form}
            handleSendOtp={handleSendOtp}
            loading={loading}
          />
        )}

        {step === 2 && (
          <VerifyOtpStep
            email={email}
            handleSendOtp={handleSendOtp}
            handleVerifyOtp={handleVerifyOtp}
            loading={loading}
            otpValue={otpValue}
            setOtpValue={setOtpValue}
          />
        )}

        {step === 3 && (
          <ResetPasswordStep
            form={form}
            handleResetPassword={handleResetPassword}
            loading={loading}
          />
        )}

        {(step === 1 || step === 2) && (
          <div className="text-center mt-8 pt-4 auth-footer">
            <button
              onClick={() => navigate('/login')}
              className="auth-link inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors"
              type="button"
            >
              <ArrowLeftOutlined /> Quay lại đăng nhập
            </button>
          </div>
        )}
      </div>
    </div>
  </AntdThemeBridge>
);
