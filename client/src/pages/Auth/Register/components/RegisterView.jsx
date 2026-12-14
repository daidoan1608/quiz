import React from 'react';
import { AuthCard } from 'pages/Auth/components/AuthCard';
import { AuthFooterLink } from 'pages/Auth/components/AuthFooterLink';
import { AuthFormField } from 'pages/Auth/components/AuthFormField';
import { AuthSubmitButton } from 'pages/Auth/components/AuthSubmitButton';

const REGISTER_RULES = {
  username: [
    { required: true, message: 'Vui lòng nhập tên đăng nhập!' },
    { min: 3, message: 'Tên đăng nhập phải có ít nhất 3 ký tự!' },
    { max: 20, message: 'Tên đăng nhập không được quá 20 ký tự!' },
    {
      pattern: /^[a-zA-Z0-9_]+$/,
      message: 'Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới!',
    },
  ],
  fullName: [{ required: true, message: 'Vui lòng nhập họ và tên!' }],
  email: [
    { required: true, message: 'Vui lòng nhập email!' },
    { type: 'email', message: 'Email không hợp lệ!' },
  ],
  password: [
    { required: true, message: 'Vui lòng nhập mật khẩu!' },
    { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự!' },
  ],
  confirmPassword: [
    { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
    { matchField: 'password', message: 'Mật khẩu xác nhận không khớp!' },
  ],
};

export const RegisterView = ({ form, handleSubmit, loading, navigate }) => {
  const onSubmit = (event) => {
    event.preventDefault();
    if (!form.validate(REGISTER_RULES)) return;
    handleSubmit(form.values);
  };

  return (
    <AuthCard
      navigate={navigate}
      title="ĐĂNG KÝ TÀI KHOẢN"
      subtitle="Tạo tài khoản để bắt đầu hành trình học tập"
    >
      <form
        noValidate
        autoComplete="off"
        onSubmit={onSubmit}
        className="auth-form mt-8 space-y-4"
      >
        <AuthFormField
          error={form.errors.username}
          icon="person"
          name="username"
          onChange={(val) => form.setFieldValue('username', val)}
          placeholder="Tên đăng nhập"
          value={form.values.username}
        />

        <AuthFormField
          error={form.errors.fullName}
          icon="badge"
          name="fullName"
          onChange={(val) => form.setFieldValue('fullName', val)}
          placeholder="Họ và tên"
          value={form.values.fullName}
        />

        <AuthFormField
          error={form.errors.email}
          icon="mail"
          name="email"
          onChange={(val) => form.setFieldValue('email', val)}
          placeholder="Email"
          type="email"
          value={form.values.email}
        />

        <AuthFormField
          autoComplete="new-password"
          error={form.errors.password}
          icon="lock"
          name="password"
          onChange={(val) => form.setFieldValue('password', val)}
          placeholder="Mật khẩu"
          type="password"
          value={form.values.password}
        />

        <AuthFormField
          autoComplete="new-password"
          className="mb-6"
          error={form.errors.confirmPassword}
          icon="lock"
          name="confirmPassword"
          onChange={(val) => form.setFieldValue('confirmPassword', val)}
          placeholder="Xác nhận mật khẩu"
          type="password"
          value={form.values.confirmPassword}
        />

        <AuthSubmitButton loading={loading}>Đăng ký ngay</AuthSubmitButton>
      </form>

      <AuthFooterLink
        label="Đã có tài khoản?"
        linkText="Đăng nhập ngay"
        to="/login"
      />
    </AuthCard>
  );
};
