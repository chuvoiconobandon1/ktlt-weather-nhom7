const THEMES = ['theme-sunny', 'theme-cloudy', 'theme-rainy', 'theme-snow', 'theme-night'];

export function getThemeClass(code, isDay) {
  if (!isDay) return 'theme-night';

  if (code === 0 || code === 1) return 'theme-sunny';

  const isRain =
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) ||
    code >= 95;
  if (isRain) return 'theme-rainy';

  const isSnow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  if (isSnow) return 'theme-snow';

  return 'theme-cloudy';
}

export function applyTheme(code, isDay) {
  document.body.classList.remove(...THEMES);
  document.body.classList.add(getThemeClass(code, isDay));
}
