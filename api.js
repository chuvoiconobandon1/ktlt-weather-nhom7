// js/api.js — Người A
// Nhiệm vụ: nói chuyện với Open-Meteo và TRẢ VỀ DỮ LIỆU ĐÃ CHUẨN HÓA.
// QUY TẮC VÀNG: file này KHÔNG được đụng vào DOM (không document, không innerHTML).
// Vì vậy B, C, D chỉ cần gọi hàm và nhận object, không cần biết Open-Meteo trả gì.

import {
  GEOCODING_URL,
  FORECAST_URL,
  AIR_QUALITY_URL,
  FORECAST_DAYS,
  HOURLY_COUNT,
  REQUEST_TIMEOUT_MS,
  getAqiLevel,
} from "./constants.js";

// =====================================================================
// 1. fetchJson — hàm "gọi mạng" dùng chung cho cả 3 API
// Gom xử lý lỗi vào MỘT chỗ để không phải lặp lại try/catch ở mỗi hàm.
// Mọi lỗi đều được ném ra dưới dạng Error có message tiếng Việt thân thiện,
// để B chỉ việc hiện error.message lên màn hình.
// =====================================================================
async function fetchJson(url) {
  // AbortController cho phép HUỶ request nếu quá lâu (timeout).
  // fetch mặc định không có timeout, mạng treo là treo mãi.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err) {
    // fetch chỉ ném lỗi ở 2 trường hợp: bị huỷ (timeout) hoặc mất mạng.
    if (err.name === "AbortError") {
      throw new Error("Máy chủ phản hồi quá lâu. Vui lòng thử lại sau.");
    }
    throw new Error("Không có kết nối mạng. Hãy kiểm tra internet và thử lại.");
  } finally {
    clearTimeout(timer); // luôn dọn đồng hồ, dù thành công hay lỗi
  }

  // QUAN TRỌNG: fetch KHÔNG ném lỗi khi server trả 404/500/429.
  // Phải tự kiểm tra response.ok.
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Gọi dữ liệu quá nhiều lần. Vui lòng đợi một lát rồi thử lại.");
    }
    throw new Error(`Máy chủ báo lỗi (mã ${response.status}). Vui lòng thử lại sau.`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error("Dữ liệu nhận về không hợp lệ.");
  }
}

// Ghép URL gốc + tham số. URLSearchParams tự mã hóa tiếng Việt/dấu cách
// ("Hà Nội" -> "H%C3%A0+N%E1%BB%99i") nên không bao giờ hỏng URL.
function buildUrl(baseUrl, params) {
  return `${baseUrl}?${new URLSearchParams(params).toString()}`;
}

// =====================================================================
// 2. searchCity(name) — Geocoding: tên thành phố -> tọa độ
// Trả về { name, country, lat, lon }
// =====================================================================
export async function searchCity(name) {
  const query = String(name ?? "").trim();
  if (!query) {
    throw new Error("Vui lòng nhập tên thành phố.");
  }

  const url = buildUrl(GEOCODING_URL, {
    name: query,
    count: 1,        // chỉ cần kết quả đầu tiên (đúng nhất)
    language: "vi",  // tên trả về bằng tiếng Việt nếu có
    format: "json",
  });

  const data = await fetchJson(url);

  // Khi không có kết quả, Open-Meteo KHÔNG báo lỗi mà trả về object không có "results".
  // Nếu không kiểm tra, data.results[0] sẽ làm web sập với lỗi khó hiểu.
  if (!data.results || data.results.length === 0) {
    throw new Error(`Không tìm thấy thành phố "${query}". Hãy thử tên khác.`);
  }

  const place = data.results[0];
  return {
    name: place.name,
    country: place.country ?? "",
    lat: place.latitude,
    lon: place.longitude,
  };
}

// =====================================================================
// 3. Hàm gọi từng API (nội bộ, không export)
// =====================================================================
function fetchForecast(lat, lon) {
  const url = buildUrl(FORECAST_URL, {
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,is_day",
    hourly: "temperature_2m,relative_humidity_2m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",            // giờ theo múi giờ của thành phố (không phải giờ máy mình)
    forecast_days: FORECAST_DAYS, // 5 ngày
  });
  return fetchJson(url);
}

function fetchAirQuality(lat, lon) {
  const url = buildUrl(AIR_QUALITY_URL, {
    latitude: lat,
    longitude: lon,
    current: "us_aqi",
    timezone: "auto",
  });
  return fetchJson(url);
}

// =====================================================================
// 4. Hàm chuẩn hóa — biến JSON "thô" của Open-Meteo thành định dạng cả nhóm đã chốt
// Tách riêng thành hàm thuần (không gọi mạng) để dễ test bằng mock.
// =====================================================================

// Kiểm tra dữ liệu có đủ trường bắt buộc không, tránh "undefined" lọt vào giao diện.
function assertForecastComplete(f) {
  const ok =
    f &&
    f.current &&
    f.hourly &&
    f.daily &&
    Array.isArray(f.hourly.time) &&
    Array.isArray(f.daily.time) &&
    f.current.temperature_2m != null &&
    f.current.relative_humidity_2m != null &&
    f.current.weather_code != null;
  if (!ok) {
    throw new Error("Dữ liệu thời tiết trả về bị thiếu. Vui lòng thử lại.");
  }
}

// Lấy 24 giờ TIẾP THEO tính từ giờ hiện tại.
// Open-Meteo trả hourly cho cả 5 ngày bắt đầu từ 00:00 hôm nay (120 phần tử),
// nên phải tìm vị trí của giờ hiện tại rồi cắt 24 phần tử từ đó.
function buildHourly(forecast) {
  const { time, temperature_2m, relative_humidity_2m } = forecast.hourly;

  // current.time dạng "2025-12-02T18:15" -> làm tròn xuống giờ: "2025-12-02T18:00"
  const currentHour = `${forecast.current.time.slice(0, 13)}:00`;
  // Chuỗi ISO cùng múi giờ so sánh bằng chữ được (chữ nhỏ hơn = thời gian sớm hơn).
  let start = time.findIndex((t) => t >= currentHour);
  if (start === -1) start = 0;

  const end = start + HOURLY_COUNT;
  return {
    labels: time.slice(start, end).map((t) => t.slice(11, 16)), // "18:00"
    temps: temperature_2m.slice(start, end),
    humidity: relative_humidity_2m.slice(start, end),
  };
}

export function normalizeWeatherData({ location, forecast, airQuality }) {
  assertForecastComplete(forecast);

  const aqi = airQuality?.current?.us_aqi ?? null; // null nếu API chất lượng KK lỗi

  return {
    location, // { name, country, lat, lon } — truyền từ ngoài vào
    current: {
      temp: forecast.current.temperature_2m,
      humidity: forecast.current.relative_humidity_2m,
      windSpeed: forecast.current.wind_speed_10m,
      pressure: forecast.current.pressure_msl,
      weatherCode: forecast.current.weather_code,
      isDay: forecast.current.is_day === 1, // API trả 1/0 -> đổi sang true/false
      aqi,
      aqiLevel: getAqiLevel(aqi),
    },
    // Mảng 5 ngày: ghép theo chỉ số i của 3 mảng song song
    daily: forecast.daily.time.map((date, i) => ({
      date,
      tempMax: forecast.daily.temperature_2m_max[i],
      tempMin: forecast.daily.temperature_2m_min[i],
      weatherCode: forecast.daily.weather_code[i],
    })),
    hourly: buildHourly(forecast),
  };
}

// =====================================================================
// 5. getWeatherData(lat, lon) — hàm chính mà main.js (người B) sẽ gọi
// Forecast và Air Quality KHÔNG phụ thuộc nhau (chỉ cần tọa độ) nên gọi SONG SONG
// bằng Promise.all: tổng thời gian = thời gian của API chậm nhất, không phải cộng dồn.
// =====================================================================
export async function getWeatherData(lat, lon, place = {}) {
  // place (tùy chọn) = kết quả của searchCity, để gắn tên + quốc gia vào data.location.
  // Hợp đồng nhóm chỉ yêu cầu (lat, lon); tham số thứ 3 là phần thêm, gọi thiếu vẫn chạy.
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (
    !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
    latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
  ) {
    throw new Error("Tọa độ không hợp lệ.");
  }

  const [forecast, airQuality] = await Promise.all([
    fetchForecast(latitude, longitude),
    // Chất lượng không khí chỉ là thông tin phụ: nếu riêng nó lỗi thì vẫn hiện thời tiết,
    // aqi = null. Còn forecast lỗi thì ném lỗi luôn vì không có gì để hiển thị.
    fetchAirQuality(latitude, longitude).catch(() => null),
  ]);

  return normalizeWeatherData({
    location: { name: place.name ?? "", country: place.country ?? "", lat: latitude, lon: longitude },
    forecast,
    airQuality,
  });
}
