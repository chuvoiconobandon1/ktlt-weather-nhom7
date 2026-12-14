import { getWeatherIcon } from './icons.js';

export function renderForecast(daily) {
  const container = document.getElementById('forecast-container');
  container.innerHTML = '';

  daily.slice(0, 5).forEach((day) => {
    const date = new Date(day.date + 'T00:00:00');
    const weekday = date.toLocaleDateString('vi-VN', { weekday: 'short' });
    

    const card = document.createElement('div');
    card.className = 'forecast-card';

    const name = document.createElement('div');
    name.className = 'forecast-day';
    name.textContent = weekday;

    const icon = document.createElement('div');
    icon.className = 'forecast-icon';
    icon.textContent = getWeatherIcon(day.weatherCode);

    const temps = document.createElement('div');
    temps.className = 'forecast-temps';
    temps.textContent = `${Math.round(day.tempMax)}° / ${Math.round(day.tempMin)}°`;

    card.append(name, icon, temps);
    container.append(card);
  });
}