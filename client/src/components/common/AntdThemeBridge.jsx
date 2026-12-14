import React, { useMemo } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useTheme } from 'context/theme/ThemeProvider';
import { getThemePalette } from 'context/theme/themeConstants';

const FONT_FAMILY =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const AntdThemeBridge = ({ children }) => {
  const { mode, colorTheme } = useTheme();
  const isDark = mode === 'dark';

  const themeConfig = useMemo(() => {
    const palette = getThemePalette(mode, colorTheme);

    return {
      algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: palette.primary,
        colorInfo: palette.primary,
        colorLink: palette.primary,
        colorLinkHover: palette.hover,
        colorSuccess: palette.success,
        colorError: palette.error,
        colorWarning: palette.warning,
        colorTextLightSolid: palette.onPrimary,
        colorBgLayout: palette.bgLayout,
        colorBgContainer: palette.bgContainer,
        colorBgElevated: palette.bgContainer,
        colorBorder: palette.borderInput,
        colorBorderSecondary: palette.border,
        colorText: palette.text,
        colorTextSecondary: palette.textSecondary,
        fontFamily: FONT_FAMILY,
        borderRadius: 12,
        borderRadiusSM: 8,
        borderRadiusLG: 18,
        motionDurationMid: '0.2s',
        motionEaseInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      components: {
        Button: {
          primaryShadow: 'none',
          fontWeight: 600,
        },
      },
    };
  }, [colorTheme, isDark, mode]);

  return <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>;
};
