import { getStorageItem, setStorageItem } from 'utils/storage';
import {
  DEFAULT_THEME_COLOR,
  LEGACY_THEME_COLOR_ALIASES,
  THEME_COLOR_NAMES,
  THEME_COLOR_STORAGE_KEY,
  THEME_MODE_STORAGE_KEY,
} from './themeConstants';

export const getInitialMode = () => {
  const storedMode = getStorageItem(THEME_MODE_STORAGE_KEY);
  if (storedMode === 'light' || storedMode === 'dark') {
    return storedMode;
  }

  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }

  return 'light';
};

export const getInitialColorTheme = () => {
  const storedColorTheme = getStorageItem(THEME_COLOR_STORAGE_KEY);
  const colorTheme =
    LEGACY_THEME_COLOR_ALIASES[storedColorTheme] || storedColorTheme;

  if (THEME_COLOR_NAMES.includes(colorTheme)) {
    return colorTheme;
  }

  return DEFAULT_THEME_COLOR;
};

export const persistThemePreference = ({ colorTheme, mode }) => {
  setStorageItem(THEME_MODE_STORAGE_KEY, mode);
  setStorageItem(THEME_COLOR_STORAGE_KEY, colorTheme);
};
