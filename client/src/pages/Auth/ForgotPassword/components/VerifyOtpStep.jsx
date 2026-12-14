import React from 'react';
import OtpInput from 'react-otp-input';
import { AuthSubmitButton } from 'pages/Auth/components/AuthSubmitButton';

export const VerifyOtpStep = ({
  email,
  handleSendOtp,
  handleVerifyOtp,
  loading,
  otpValue,
  setOtpValue,
}) => (
  <div className="space-y-6">
    <div className="flex justify-center py-2">
      <OtpInput
        value={otpValue}
        onChange={setOtpValue}
        numInputs={6}
        containerStyle="flex items-center justify-center gap-1.5 sm:gap-2"
        renderInput={(props) => <input {...props} className="auth-otp-input" />}
      />
    </div>

    <AuthSubmitButton
      loading={loading}
      onClick={handleVerifyOtp}
      type="button"
    >
      Xác nhận OTP
    </AuthSubmitButton>

    <div className="auth-subtitle text-center text-sm pt-2">
      Chưa nhận được mã?{' '}
      <button
        onClick={() => handleSendOtp({ email })}
        className="auth-link font-medium hover:underline transition-colors"
        type="button"
      >
        Gửi lại
      </button>
    </div>
  </div>
);
