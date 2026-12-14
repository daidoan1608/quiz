import React from 'react';
import { PageLoadingState } from '../../../../components/common/PageState';

export const VerifyEmailView = ({ message, navigate, status }) => {
  if (status === 'loading') {
    return (
      <PageLoadingState
        type="spinner"
        className="auth-page"
        label="Đang xác thực email..."
        minHeightClassName="min-h-screen"
      />
    );
  }

  const isSuccess = status === 'success';

  return (
    <div className="auth-page min-h-screen flex items-center justify-center px-4 py-12">
      <div className="auth-card rounded-2xl shadow-xl p-8 max-w-lg w-full text-center">
        <div
          className={`mx-auto flex size-14 items-center justify-center rounded-2xl ${
            isSuccess
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
              : 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
          }`}
        >
          <span className="material-symbols-outlined text-3xl">
            {isSuccess ? 'check_circle' : 'error'}
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900 dark:text-white">
          {isSuccess ? 'Xác thực email thành công' : 'Xác thực email thất bại'}
        </h1>

        {message && (
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {message}
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="aura-button aura-button-primary px-5 text-sm"
          >
            Đi tới đăng nhập
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="aura-button aura-button-subtle px-5 text-sm"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
};
