import React from 'react';
import { AuthFormField } from 'pages/Auth/components/AuthFormField';
import { AuthSubmitButton } from 'pages/Auth/components/AuthSubmitButton';

const RESET_PASSWORD_RULES = {
  password: [
    { required: true, message: 'Nhập mật khẩu!' },
    { min: 6, message: 'Tối thiểu 6 ký tự!' },
  ],
  confirmPassword: [
    { required: true, message: 'Xác nhận mật khẩu!' },
    { matchField: 'password', message: 'Mật khẩu không khớp!' },
  ],
};

export const ResetPasswordStep = ({ form, handleResetPassword, loading }) => {
  const onSubmit = (event) => {
    event.preventDefault();
    if (!form.validate(RESET_PASSWORD_RULES)) return;
    handleResetPassword(form.values);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <AuthFormField
        autoComplete="new-password"
        error={form.errors.password}
        icon="lock"
        name="password"
        onChange={(val) => form.setFieldValue('password', val)}
        placeholder="Mật khẩu mới"
        type="password"
        value={form.values.password}
      />

      <AuthFormField
        autoComplete="new-password"
        error={form.errors.confirmPassword}
        icon="lock"
        name="confirmPassword"
        onChange={(val) => form.setFieldValue('confirmPassword', val)}
        placeholder="Nhập lại mật khẩu"
        type="password"
        value={form.values.confirmPassword}
      />

      <AuthSubmitButton className="mt-6" loading={loading}>
        Hoàn tất
      </AuthSubmitButton>
    </form>
  );
};
