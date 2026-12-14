import React from 'react';
import { useSimpleForm } from 'pages/Auth/components/useSimpleForm';
import { RegisterView } from './components/RegisterView';
import { useRegisterForm } from './hooks/useRegisterForm';

function RegisterForm() {
  const form = useSimpleForm({
    username: '',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const registerForm = useRegisterForm(form);

  return <RegisterView form={form} {...registerForm} />;
}

export default RegisterForm;
