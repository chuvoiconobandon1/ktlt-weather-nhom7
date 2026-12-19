import { getWeatherIcon, getWeatherText } from './icons.js';

function line(className, text) {
  const el = document.createElement('div');
  el.className = className;
  el.textContent = text;
  return el;
}

// Phần đầu trang: tên thành phố, nhiệt độ lớn, trạng thái, cao/thấp (thay cho thẻ hiện tại cũ)
export function renderHero(data) {
  const el = document.getElementById('hero');
  if (!el || !data) return;
  const { location, current, daily } = data;
  const today = daily && daily[0];

  el.innerHTML = '';
  if (location.country) el.append(line('hero-kicker', location.country));
  el.append(
    line('hero-city', location.name),
    line('hero-temp', Math.round(current.temp) + '°'),
    line('hero-desc',
      `${getWeatherIcon(current.weatherCode, current.isDay)} ${getWeatherText(current.weatherCode)}`)
  );
  if (today) {
    el.append(line('hero-range',
      `Cao ${Math.round(today.tempMax)}° · Thấp ${Math.round(today.tempMin)}°`));
  }
}
