// js/api.js — Người A (bản đầy đủ)
// Nhiệm vụ: gọi API và TRẢ VỀ DỮ LIỆU ĐÃ CHUẨN HÓA. KHÔNG đụng vào DOM.
//
// Hàm export:
//   searchCity(name)              -> {name, country, lat, lon}      (kết quả đầu tiên)
//   searchCities(name)            -> mảng gợi ý để người dùng chọn
//   reverseGeocode(lat, lon)      -> {name, country, lat, lon}      (không bao giờ ném lỗi)
//   getWeatherData(lat, lon, place?) -> object chuẩn hóa (hợp đồng của nhóm)
//   getWeatherByCity(name)        -> tìm thành phố + lấy thời tiết (tiện dụng)
//   getWeatherByCoords(lat, lon)  -> tên từ tọa độ + lấy thời tiết (dùng cho Geolocation)

import {
  GEOCODING_URL,
  FORECAST_URL,
  AIR_QUALITY_URL,
  REVERSE_GEOCODING_URL,
  FORECAST_DAYS,
  HOURLY_COUNT,
  SEARCH_RESULT_COUNT,
  REQUEST_TIMEOUT_MS,
  DEFAULT_LOCATION_NAME,
  getWeatherInfo,
  getAqiInfo,
} from "./constants.js";

// =====================================================================
// 1. fetchJson — hàm gọi mạng dùng chung. Mọi lỗi -> Error có message tiếng Việt
// để giao diện chỉ việc hiện error.message.
// =====================================================================
async function fetchJson(url) {
  // fetch không có timeout mặc định -> dùng AbortController để tự huỷ sau N giây.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Máy chủ phản hồi quá lâu. Vui lòng thử lại sau.");
    }
    throw new Error("Không có kết nối mạng. Hãy kiểm tra internet và thử lại.");
  } finally {
    clearTimeout(timer);
  }

  // fetch KHÔNG ném lỗi khi server trả 404/429/500 -> phải tự kiểm tra response.ok.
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

// URLSearchParams tự mã hóa tiếng Việt và dấu cách trong URL.
function buildUrl(baseUrl, params) {
  return `${baseUrl}?${new URLSearchParams(params).toString()}`;
}

// Kiểm tra tọa độ hợp lệ, trả về số.
function parseCoords(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (
    !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
    latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
  ) {
    throw new Error("Tọa độ không hợp lệ.");
  }
  return { latitude, longitude };
}

// =====================================================================
// 2. Tìm thành phố (Geocoding)
// =====================================================================

// Trả về MẢNG gợi ý (tối đa 5) — dùng cho ô tìm kiếm có danh sách chọn.
// Có thêm admin1 (tỉnh/bang) để phân biệt các thành phố trùng tên.
export async function searchCities(name, count = SEARCH_RESULT_COUNT) {
  const query = String(name ?? "").trim();
  if (!query) {
    throw new Error("Vui lòng nhập tên thành phố.");
  }

  const data = await fetchJson(
    buildUrl(GEOCODING_URL, { name: query, count, language: "vi", format: "json" })
  );

  // Không có kết quả thì Open-Meteo vẫn trả 200 nhưng KHÔNG có "results".
  if (!data.results || data.results.length === 0) {
    throw new Error(`Không tìm thấy thành phố "${query}". Hãy thử tên khác.`);
  }

  return data.results.map((place) => ({
    name: place.name,
    country: place.country ?? "",
    admin1: place.admin1 ?? "", // tỉnh / bang
    lat: place.latitude,
    lon: place.longitude,
  }));
}

// Hợp đồng của nhóm: trả về kết quả đầu tiên {name, country, lat, lon}.
export async function searchCity(name) {
  const [first] = await searchCities(name, 1);
  return { name: first.name, country: first.country, lat: first.lat, lon: first.lon };
}

// =====================================================================
// 3. Tọa độ -> tên thành phố (cho Geolocation)
// Hàm này KHÔNG BAO GIỜ ném lỗi: nếu tra không được thì dùng tên mặc định,
// vì thiếu tên không nên làm hỏng cả trang thời tiết.
// =====================================================================
export async function reverseGeocode(lat, lon) {
  const { latitude, longitude } = parseCoords(lat, lon);
  try {
    const data = await fetchJson(
      buildUrl(REVERSE_GEOCODING_URL, {
        latitude,
        longitude,
        localityLanguage: "vi",
      })
    );
    const name = data.city || data.locality || data.principalSubdivision || DEFAULT_LOCATION_NAME;
    return { name, country: data.countryName ?? "", lat: latitude, lon: longitude };
  } catch {
    return { name: DEFAULT_LOCATION_NAME, country: "", lat: latitude, lon: longitude };
  }
}

// =====================================================================
// 4. Gọi Forecast và Air Quality
// =====================================================================
function fetchForecast(lat, lon) {
  return fetchJson(
    buildUrl(FORECAST_URL, {
      latitude: lat,
      longitude: lon,
      current:
        "temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,is_day",
      hourly: "temperature_2m,relative_humidity_2m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",             // giờ theo múi giờ của thành phố
      forecast_days: FORECAST_DAYS, // 5 ngày
    })
  );
}

function fetchAirQuality(lat, lon) {
  return fetchJson(
    buildUrl(AIR_QUALITY_URL, {
      latitude: lat,
      longitude: lon,
      current: "us_aqi,pm2_5,pm10",
      timezone: "auto",
    })
  );
}

// =====================================================================
// 5. Chuẩn hóa dữ liệu (hàm thuần, không gọi mạng -> dễ test bằng mock)
// =====================================================================
function assertForecastComplete(f) {
  const ok =
    f && f.current && f.hourly && f.daily &&
    Array.isArray(f.hourly.time) && Array.isArray(f.daily.time) &&
    f.current.temperature_2m != null &&
    f.current.relative_humidity_2m != null &&
    f.current.weather_code != null;
  if (!ok) {
    throw new Error("Dữ liệu thời tiết trả về bị thiếu. Vui lòng thử lại.");
  }
}

// Lấy 24 giờ TIẾP THEO từ giờ hiện tại (API trả hourly từ 00:00 hôm nay, 120 phần tử).
function buildHourly(forecast) {
  const { time, temperature_2m, relative_humidity_2m } = forecast.hourly;
  const currentHour = `${forecast.current.time.slice(0, 13)}:00`; // "2026-12-02T18:00"
  let start = time.findIndex((t) => t >= currentHour); // chuỗi ISO cùng múi giờ so sánh được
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

  const aqi = airQuality?.current?.us_aqi ?? null;
  const aqiInfo = getAqiInfo(aqi);
  const info = getWeatherInfo(forecast.current.weather_code);

  return {
    location,
    current: {
      // --- Các trường theo hợp đồng nhóm (giữ nguyên tên) ---
      temp: forecast.current.temperature_2m,
      humidity: forecast.current.relative_humidity_2m,
      windSpeed: forecast.current.wind_speed_10m,
      pressure: forecast.current.pressure_msl,
      weatherCode: forecast.current.weather_code,
      isDay: forecast.current.is_day === 1,
      aqi,
      aqiLevel: aqiInfo.label,
      // --- Trường bổ sung (thêm vào, không làm hỏng code cũ) ---
      description: info.description, // "Mưa nhẹ"
      icon: info.icon,               // "🌦️"
      theme: info.theme,             // sunny | cloudy | rainy | snowy
      aqiColor: aqiInfo.color,
      feelsLike: forecast.current.apparent_temperature ?? null,
      pm25: airQuality?.current?.pm2_5 ?? null,
      pm10: airQuality?.current?.pm10 ?? null,
      time: forecast.current.time,   // thời điểm cập nhật
    },
    daily: forecast.daily.time.map((date, i) => {
      const code = forecast.daily.weather_code[i];
      const dayInfo = getWeatherInfo(code);
      return {
        date,
        tempMax: forecast.daily.temperature_2m_max[i],
        tempMin: forecast.daily.temperature_2m_min[i],
        weatherCode: code,
        description: dayInfo.description,
        icon: dayInfo.icon,
      };
    }),
    hourly: buildHourly(forecast),
  };
}

// =====================================================================
// 6. Hàm chính cho giao diện
// =====================================================================

// Forecast và Air Quality chỉ cần tọa độ, không phụ thuộc nhau -> gọi SONG SONG (Promise.all).
// place (tùy chọn) = kết quả searchCity/reverseGeocode để gắn tên vào data.location.
export async function getWeatherData(lat, lon, place = {}) {
  const { latitude, longitude } = parseCoords(lat, lon);

  const [forecast, airQuality] = await Promise.all([
    fetchForecast(latitude, longitude),
    // AQI chỉ là thông tin phụ: lỗi riêng nó thì vẫn hiện thời tiết, aqi = null.
    fetchAirQuality(latitude, longitude).catch(() => null),
  ]);

  return normalizeWeatherData({
    location: {
      name: place.name ?? "",
      country: place.country ?? "",
      lat: latitude,
      lon: longitude,
    },
    forecast,
    airQuality,
  });
}

// Tìm theo tên rồi lấy thời tiết. Dùng cho nút "Tìm kiếm".
export async function getWeatherByCity(name) {
  const city = await searchCity(name);
  return getWeatherData(city.lat, city.lon, city);
}

// Dùng cho nút "Vị trí của tôi": có tọa độ từ navigator.geolocation.
// Tra tên và lấy thời tiết CHẠY SONG SONG cho nhanh.
export async function getWeatherByCoords(lat, lon) {
  const { latitude, longitude } = parseCoords(lat, lon);
  const [place, data] = await Promise.all([
    reverseGeocode(latitude, longitude),
    getWeatherData(latitude, longitude),
  ]);
  data.location = { ...data.location, name: place.name, country: place.country };
  return data;
}
