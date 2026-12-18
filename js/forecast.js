import { getWeatherIcon } from './icons.js';

export function renderForecast(daily) {
  const container = document.getElementById('forecast');
  container.innerHTML = '';

  const days = daily.slice(0, 5);
  const min = Math.min(...days.map((d) => d.tempMin));
  const max = Math.max(...days.map((d) => d.tempMax));
  const span = max - min || 1;

  days.forEach((day, i) => {
    const date = new Date(day.date + 'T00:00:00');
    const label = i === 0 ? 'Hôm nay' : date.toLocaleDateString('vi-VN', { weekday: 'short' });
    const left = ((day.tempMin - min) / span) * 100;
    const width = ((day.tempMax - day.tempMin) / span) * 100;

    const row = document.createElement('div');
    row.className = 'forecast-row';
    row.innerHTML = `
      <span class="fr-day">${label}</span>
      <span class="fr-icon">${getWeatherIcon(day.weatherCode)}</span>
      <span class="fr-min">${Math.round(day.tempMin)}°</span>
      <span class="fr-bar"><span class="fr-fill" style="left:${left}%;width:${width}%"></span></span>
      <span class="fr-max">${Math.round(day.tempMax)}°</span>`;
    container.append(row);
  });
}
