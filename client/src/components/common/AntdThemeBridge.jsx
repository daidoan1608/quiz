import React from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useTheme } from 'context/theme/ThemeProvider';

export const AntdThemeBridge = ({ children }) => {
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
