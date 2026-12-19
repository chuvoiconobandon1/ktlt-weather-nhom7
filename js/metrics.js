// Các thẻ chỉ số phụ: gió, độ ẩm, áp suất, AQI, cao/thấp hôm nay
function aqiColor(aqi) {
  if (aqi == null) return '#9aa5b1';
  if (aqi <= 50) return '#7ee0a5';
  if (aqi <= 100) return '#f2c94c';
  if (aqi <= 150) return '#f2994a';
  if (aqi <= 200) return '#eb5757';
  return '#bb6bd9';
}

function tile(icon, label, value, extra = '', wide = false) {
  const el = document.createElement('div');
  el.className = 'metric-card glass' + (wide ? ' metric-wide' : '');

  const head = document.createElement('div');
  head.className = 'metric-label';
  head.textContent = `${icon} ${label}`;

  const val = document.createElement('div');
  val.className = 'metric-value';
  val.textContent = value;

  el.append(head, val);
  if (extra instanceof Node) el.append(extra);
  else if (extra) {
    const note = document.createElement('div');
    note.className = 'metric-note';
    note.textContent = extra;
    el.append(note);
  }
  return el;
}

export function renderMetrics(current, today) {
  const container = document.getElementById('metrics');
  if (!container || !current) return;
  container.innerHTML = '';

  const wind = Math.round(current.windSpeed);
  const windNote = wind < 12 ? 'Gió nhẹ' : wind < 29 ? 'Gió vừa' : 'Gió mạnh';

  const hum = Math.round(current.humidity);
  const humNote = hum < 40 ? 'Khô' : hum <= 70 ? 'Dễ chịu' : 'Ẩm';

  const press = Math.round(current.pressure);
  const pressNote = press < 1009 ? 'Thấp' : press <= 1022 ? 'Bình thường' : 'Cao';

  const bar = document.createElement('div');
  bar.className = 'aqi-bar';
  const fill = document.createElement('span');
  fill.style.width = Math.min((current.aqi ?? 0) / 300, 1) * 100 + '%';
  fill.style.background = aqiColor(current.aqi);
  bar.append(fill);

  const aqiCard = tile('🌫️', 'Chất lượng không khí',
    current.aqi == null ? '--' : `${Math.round(current.aqi)} · ${current.aqiLevel}`, bar, true);

  container.append(
    tile('💨', 'Gió', `${wind} km/h`, windNote),
    tile('💧', 'Độ ẩm', `${hum}%`, humNote),
    tile('⏲️', 'Áp suất', `${press} hPa`, pressNote),
    tile('🌡️', 'Hôm nay',
      today ? `${Math.round(today.tempMax)}° / ${Math.round(today.tempMin)}°` : '--', 'Cao / thấp'),
    aqiCard
  );
}
