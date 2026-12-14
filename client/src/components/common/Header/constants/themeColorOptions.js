import { THEME_COLOR_NAMES, THEME_PALETTES } from 'context/theme/themeConstants';

export const createThemeColorOptions = (t) => [
  ...THEME_COLOR_NAMES.map((name) => ({
    name,
    color: THEME_PALETTES.light[name].primary,
    label: t(`theme.colorLabel.${name}`),
  })),
];
