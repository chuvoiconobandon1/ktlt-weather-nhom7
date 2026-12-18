export function getWeatherIcon(code, isDay = true) {
  if (code === 0) return isDay ? '☀️' : '🌙';
  if (code <= 2) return isDay ? '🌤️' : '☁️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 57) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code === 85 || code === 86) return '🌨️';
  if (code >= 95) return '⛈️';
  return '❓';
}

export function getWeatherText(code) {
  if (code === 0) return 'Trời quang';
  if (code === 1) return 'Ít mây';
  if (code === 2) return 'Mây rải rác';
  if (code === 3) return 'Nhiều mây';
  if (code === 45 || code === 48) return 'Sương mù';
  if (code >= 51 && code <= 57) return 'Mưa phùn';
  if (code === 66 || code === 67) return 'Mưa lạnh';
  if (code >= 61 && code <= 65) return 'Có mưa';
  if (code >= 71 && code <= 77) return 'Có tuyết';
  if (code >= 80 && code <= 82) return 'Mưa rào';
  if (code === 85 || code === 86) return 'Mưa tuyết';
  if (code >= 95) return 'Dông';
  return 'Không rõ';
}