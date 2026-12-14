export const THEME_MODE_STORAGE_KEY = 'theme-mode';
export const THEME_COLOR_STORAGE_KEY = 'theme-color';

export const DEFAULT_THEME_COLOR = 'blue';

export const THEME_COLOR_NAMES = [
  'blue',
  'emerald',
  'rose',
  'sunset',
  'indigo',
];

// Old theme keys persisted in localStorage -> current names.
export const LEGACY_THEME_COLOR_ALIASES = {
  cyberpunk: 'rose',
  slate: 'indigo',
};

export const THEME_COLOR_CLASSES = THEME_COLOR_NAMES.map(
  (colorName) => `theme-${colorName}`
);

/**
 * Concrete palette per theme, kept in sync with the CSS tokens in style/index.css.
 * Used where CSS variables cannot be consumed directly (antd tokens, <meta theme-color>).
 */
export const THEME_PALETTES = {
  light: {
    blue: { primary: '#0058be', hover: '#004a9f' },
    emerald: { primary: '#047857', hover: '#065f46' },
    rose: { primary: '#be185d', hover: '#9d174d' },
    sunset: { primary: '#c2410c', hover: '#9a3412' },
    indigo: { primary: '#4f46e5', hover: '#4338ca' },
  },
  dark: {
    blue: { primary: '#60a5fa', hover: '#93c5fd' },
    emerald: { primary: '#34d399', hover: '#6ee7b7' },
    rose: { primary: '#f472b6', hover: '#f9a8d4' },
    sunset: { primary: '#fb923c', hover: '#fdba74' },
    indigo: { primary: '#818cf8', hover: '#a5b4fc' },
  },
};

export const SEMANTIC_PALETTES = {
  light: {
    success: '#15803d',
    error: '#ba1a1a',
    warning: '#b45309',
    onPrimary: '#ffffff',
    bgLayout: '#e9eef6',
    bgContainer: '#ffffff',
    border: '#d5deeb',
    borderInput: '#7d8a9e',
    text: '#191c1e',
    textSecondary: '#566173',
  },
  dark: {
    success: '#4ade80',
    error: '#f87171',
    warning: '#fbbf24',
    onPrimary: '#0f172a',
    bgLayout: '#080d1c',
    bgContainer: '#182234',
    border: '#314158',
    borderInput: '#64748b',
    text: '#f8fafc',
    textSecondary: '#a8b4c5',
  },
};

export const getThemePalette = (mode, colorTheme) => {
  const modeKey = mode === 'dark' ? 'dark' : 'light';
  const colors =
    THEME_PALETTES[modeKey][colorTheme] ||
    THEME_PALETTES[modeKey][DEFAULT_THEME_COLOR];

  return { ...SEMANTIC_PALETTES[modeKey], ...colors };
};
