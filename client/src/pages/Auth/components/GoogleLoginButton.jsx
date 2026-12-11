import React from 'react';
import { GoogleOutlined } from '@ant-design/icons';
import { appMessage } from 'utils/appMessage';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { GOOGLE_CLIENT_ID } from 'config/env';

export const GoogleLoginButton = ({ onSuccess }) => (
  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <div
      className="social-login-btn google-login-btn relative overflow-hidden isolate"
      aria-label="Đăng nhập với Google"
    >
      <span className="google-login-fallback" aria-hidden="true">
        <GoogleOutlined />
      </span>
      <div className="google-login-overlay">
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            const idToken = credentialResponse.credential;
            await onSuccess(idToken);
          }}
          onError={() => {
            appMessage.error('Đăng nhập Google thất bại!');
          }}
          useOneTap
          type="icon"
          shape="circle"
          size="large"
        />
      </div>
    </div>

    <style>{`
      .social-login-btn {
        width: 48px !important;
        min-width: 48px !important;
        height: 48px !important;
        padding: 0 !important;
        border-radius: 9999px !important;
        border: 1px solid var(--aura-border) !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: var(--aura-canvas) !important;
        color: var(--aura-text) !important;
        line-height: 1 !important;
        transition: background-color 0.2s ease, border-color 0.2s ease;
      }

      .social-login-btn:hover {
        background: var(--aura-primary-soft) !important;
        border-color: var(--aura-primary) !important;
      }

      .google-login-fallback {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        color: #ea4335;
        pointer-events: none;
        z-index: 1;
      }

      .google-login-overlay {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        border-radius: 9999px;
        opacity: 0;
      }

      .google-login-overlay iframe,
      .google-login-overlay > div,
      .google-login-overlay [role="button"] {
        width: 48px !important;
        min-width: 48px !important;
        max-width: 48px !important;
        height: 48px !important;
        border-radius: 9999px !important;
        margin: 0 !important;
      }
    `}</style>
  </GoogleOAuthProvider>
);

