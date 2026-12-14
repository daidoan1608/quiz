import React from 'react';
import { AuthFormField } from 'pages/Auth/components/AuthFormField';
import { AuthSubmitButton } from 'pages/Auth/components/AuthSubmitButton';

const SEND_OTP_RULES = {
  email: [
    { required: true, message: 'Vui lòng nhập email!' },
    { type: 'email', message: 'Email không hợp lệ!' },
  ],
};

export const SendOtpStep = ({ form, handleSendOtp, loading }) => {
  const onSubmit = (event) => {
    event.preventDefault();
    if (!form.validate(SEND_OTP_RULES)) return;
    handleSendOtp({ email: form.values.email });
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <AuthFormField
        autoComplete="email"
        error={form.errors.email}
        icon="mail"
        name="email"
        onChange={(val) => form.setFieldValue('email', val)}
        placeholder="Email của bạn"
        type="email"
        value={form.values.email}
      />

      <AuthSubmitButton loading={loading}>Gửi mã OTP</AuthSubmitButton>
    </form>
  );
};
