import React from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { AuthProvider } from './auth/AuthProvider';
import { FavoritesProvider } from './favorites/FavoritesContext';
import { LanguageProvider } from './language/LanguageProvider';
import { NotificationProvider } from './notifications/NotificationProvider';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';

const AntdThemeBridge = ({ children }) => {
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      }}
    >
      {children}
    </ConfigProvider>
  );
};

export const AppProviders = ({ children }) => (
  <LanguageProvider>
    <ThemeProvider>
      <AntdThemeBridge>
        <AuthProvider>
          <FavoritesProvider>
            <NotificationProvider>{children}</NotificationProvider>
          </FavoritesProvider>
        </AuthProvider>
      </AntdThemeBridge>
    </ThemeProvider>
  </LanguageProvider>
);
