import React from 'react';
import { Link } from 'react-router-dom';
import { AuthCard } from 'pages/Auth/components/AuthCard';
import { AuthFooterLink } from 'pages/Auth/components/AuthFooterLink';
import { AuthFormField } from 'pages/Auth/components/AuthFormField';
import { AuthSubmitButton } from 'pages/Auth/components/AuthSubmitButton';
import { GoogleLoginButton } from 'pages/Auth/components/GoogleLoginButton';

const LOGIN_RULES = {
  username: [
    {
      required: true,
      message: 'Vui lòng nhập tên đăng nhập hoặc email!',
    },
  ],
  password: [{ required: true, message: 'Vui lòng nhập mật khẩu!' }],
};

export const LoginView = ({
  form,
  handleGoogleLoginSuccess,
  handleSubmit,
  loading,
  navigate,
}) => {
  const onSubmit = (event) => {
    event.preventDefault();
    if (!form.validate(LOGIN_RULES)) return;
    handleSubmit(form.values);
  };

  return (
    <AuthCard
      navigate={navigate}
      title="ĐĂNG NHẬP"
      subtitle="Chào mừng bạn quay trở lại!"
    >
      <form
        noValidate
        onSubmit={onSubmit}
        className="auth-form mt-8 space-y-5"
      >
        <AuthFormField
          autoComplete="username"
          error={form.errors.username}
          icon="person"
          name="username"
          onChange={(val) => form.setFieldValue('username', val)}
          placeholder="Tên đăng nhập hoặc email"
          value={form.values.username}
        />

        <AuthFormField
          autoComplete="current-password"
          error={form.errors.password}
          icon="lock"
          name="password"
          onChange={(val) => form.setFieldValue('password', val)}
          placeholder="Mật khẩu"
          type="password"
          value={form.values.password}
        />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <label className="auth-checkbox inline-flex cursor-pointer items-center gap-2 text-sm select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={Boolean(form.values.remember)}
              onChange={(event) =>
                form.setFieldValue('remember', event.target.checked)
              }
              className="size-4 rounded border-[var(--aura-border-input)] accent-[var(--aura-primary)]"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          <Link
            to="/forgot"
            className="auth-link whitespace-nowrap text-sm font-medium hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <AuthSubmitButton loading={loading}>Đăng nhập</AuthSubmitButton>
      </form>

      <div>
        <div className="relative mt-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full auth-divider-line" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="auth-divider-label px-2">Hoặc đăng nhập với</span>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <GoogleLoginButton onSuccess={handleGoogleLoginSuccess} />
        </div>
      </div>

      <AuthFooterLink
        label="Chưa có tài khoản?"
        linkText="Đăng ký ngay"
        to="/register"
      />
    </AuthCard>
  );
};
