import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { PageLoadingState } from 'components/common/PageState';
import { useAuth } from 'context/auth/AuthProvider';
import { getCurrentUserId } from 'utils/storage';

const resolveReturnPath = (from) => {
  if (!from || typeof from.pathname !== 'string') return '/';
  if (!from.pathname.startsWith('/') || from.pathname.startsWith('//')) return '/';
  if (['/login', '/register'].includes(from.pathname)) return '/';
  return `${from.pathname}${from.search || ''}${from.hash || ''}`;
};

export default function RouteGuard({ children, mode }) {
  const { isClientUser, isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading && mode === 'protected') {
    return (
      <PageLoadingState
        type="spinner"
        label="Đang khởi tạo phiên đăng nhập..."
      />
    );
  }

  if (loading && mode === 'guest' && getCurrentUserId()) {
    return (
      <PageLoadingState
        type="spinner"
        label="Đang kiểm tra phiên đăng nhập..."
      />
    );
  }

  if (mode === 'guest' && isLoggedIn) {
    return <Navigate to={resolveReturnPath(location.state?.from)} replace />;
  }

  if (mode === 'protected' && (!isLoggedIn || !isClientUser)) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
