import React from 'react';
import { useSimpleForm } from 'pages/Auth/components/useSimpleForm';
import { ForgotPasswordView } from './components/ForgotPasswordView';
import { useForgotPasswordFlow } from './hooks/useForgotPasswordFlow';

const ForgotPassword = () => {
  const form = useSimpleForm({ email: '', password: '', confirmPassword: '' });
  const forgotPasswordFlow = useForgotPasswordFlow(form);

  return <ForgotPasswordView form={form} {...forgotPasswordFlow} />;
};

export default ForgotPassword;
