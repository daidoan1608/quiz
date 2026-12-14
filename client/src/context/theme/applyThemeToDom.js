import { THEME_COLOR_CLASSES, getThemePalette } from './themeConstants';
import { persistThemePreference } from './themeStorage';

const syncMetaThemeColor = (color) => {
  const meta = window.document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', color);
  }
};

export const applyThemeToDom = ({ colorTheme, mode }) => {
  const root = window.document.documentElement;

  root.classList.add('theme-transition');
  root.classList.remove('light', 'dark');
  THEME_COLOR_CLASSES.forEach((className) => root.classList.remove(className));

  root.classList.add(mode);
  root.classList.add(`theme-${colorTheme}`);
  syncMetaThemeColor(
    mode === 'dark'
      ? getThemePalette(mode, colorTheme).bgLayout
      : getThemePalette(mode, colorTheme).primary
  );
  persistThemePreference({ colorTheme, mode });

  return window.setTimeout(() => {
    root.classList.remove('theme-transition');
  }, 300);
};
