import React from 'react';
import { Navigate } from 'react-router-dom';
import { PageLoadingState } from 'components/common/PageState';
import { useAuth } from 'context/auth/AuthProvider';
import { getCurrentUserId } from 'utils/storage';

export default function RouteGuard({ children, mode }) {
  const { isClientUser, isLoggedIn, loading } = useAuth();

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
    return <Navigate to="/" replace />;
  }

  if (mode === 'protected' && (!isLoggedIn || !isClientUser)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
