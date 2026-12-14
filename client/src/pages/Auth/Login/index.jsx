import React from 'react';
import { useSimpleForm } from 'pages/Auth/components/useSimpleForm';
import { LoginView } from './components/LoginView';
import { useLoginForm } from './hooks/useLoginForm';

function Login() {
  const form = useSimpleForm({ username: '', password: '', remember: false });
  const loginForm = useLoginForm(form);

  return <LoginView form={form} {...loginForm} />;
}

export default Login;
