import React from 'react';
import { Button, Result } from 'antd';
import { AntdThemeBridge } from 'components/common/AntdThemeBridge';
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

  return (
    <AntdThemeBridge>
      <div className="auth-page min-h-screen flex items-center justify-center px-4 py-12">
        <div className="auth-card rounded-2xl shadow-xl p-6 sm:p-8 max-w-lg w-full">
          <Result
            status={status === 'success' ? 'success' : 'error'}
            title={
              status === 'success'
                ? 'Xác thực email thành công'
                : 'Xác thực email thất bại'
            }
            subTitle={message}
            extra={[
              <Button
                type="primary"
                key="login"
                onClick={() => navigate('/login')}
              >
                Đi tới đăng nhập
              </Button>,
              <Button key="home" onClick={() => navigate('/')}>
                Về trang chủ
              </Button>,
            ]}
          />
        </div>
      </div>
    </AntdThemeBridge>
  );
};
