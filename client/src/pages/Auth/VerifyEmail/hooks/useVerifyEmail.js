import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from 'api/services/authApi';
import { getApiErrorMessage } from 'api/http/apiError';

export const useVerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const verifiedTokenRef = useRef(null);
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Thiếu token xác thực email.');
      return undefined;
    }

    if (verifiedTokenRef.current === token) {
      return undefined;
    }
    verifiedTokenRef.current = token;

    let active = true;

    const verify = async () => {
      try {
        await authApi.verifyEmail(token);
        if (!active) return;
        setStatus('success');
        setMessage(
          'Email đã được xác thực thành công. Bạn có thể đăng nhập ngay.'
        );
      } catch (error) {
        if (!active) return;
        setStatus('error');
        setMessage(
          getApiErrorMessage(
            error,
            'Xác thực email thất bại hoặc liên kết đã hết hạn.'
          )
        );
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, [token]);

  return {
    message,
    navigate,
    status,
  };
};
