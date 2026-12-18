// js/constants.js — Người A (bản đầy đủ)
// Gom TẤT CẢ hằng số vào một chỗ: đổi URL, số ngày, ngưỡng AQI... chỉ sửa ở đây.

// ---------- 1. URL các API (đều miễn phí, không cần key) ----------
export const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
export const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
// Open-Meteo KHÔNG có "tọa độ -> tên thành phố", nên dùng BigDataCloud cho chức năng tự định vị.
export const REVERSE_GEOCODING_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

// ---------- 2. Cấu hình chung ----------
export const FORECAST_DAYS = 5;          // dự báo 5 ngày
export const HOURLY_COUNT = 24;          // biểu đồ 24 giờ tới
export const SEARCH_RESULT_COUNT = 5;    // số gợi ý tối đa khi tìm thành phố
export const REQUEST_TIMEOUT_MS = 8000;  // quá 8 giây thì huỷ request
export const DEFAULT_LOCATION_NAME = "Vị trí của bạn"; // tên dự phòng khi không tra được tên

// ---------- 3. Đơn vị (khớp với mặc định của Open-Meteo) để giao diện ghi sau con số ----------
export const UNITS = {
  temp: "°C",
  humidity: "%",
  windSpeed: "km/h",
  pressure: "hPa",
};

// ---------- 4. Bảng mã thời tiết WMO ----------
// weather_code từ API là SỐ. Mỗi mã -> mô tả tiếng Việt + icon (emoji) + theme.
// theme: "sunny" | "cloudy" | "rainy" | "snowy".
// Theme "night" KHÔNG ở đây vì phụ thuộc isDay (người D xử lý trong applyTheme).
export const WMO_CODES = {
  0: { description: "Trời quang", icon: "☀️", theme: "sunny" },
  1: { description: "Gần như quang đãng", icon: "🌤️", theme: "sunny" },
  2: { description: "Có mây rải rác", icon: "⛅", theme: "cloudy" },
  3: { description: "Nhiều mây", icon: "☁️", theme: "cloudy" },
  45: { description: "Sương mù", icon: "🌫️", theme: "cloudy" },
  48: { description: "Sương mù đóng băng", icon: "🌫️", theme: "cloudy" },
  51: { description: "Mưa phùn nhẹ", icon: "🌦️", theme: "rainy" },
  53: { description: "Mưa phùn vừa", icon: "🌦️", theme: "rainy" },
  55: { description: "Mưa phùn dày", icon: "🌧️", theme: "rainy" },
  56: { description: "Mưa phùn lạnh nhẹ", icon: "🌧️", theme: "rainy" },
  57: { description: "Mưa phùn lạnh dày", icon: "🌧️", theme: "rainy" },
  61: { description: "Mưa nhẹ", icon: "🌦️", theme: "rainy" },
  63: { description: "Mưa vừa", icon: "🌧️", theme: "rainy" },
  65: { description: "Mưa to", icon: "🌧️", theme: "rainy" },
  66: { description: "Mưa lạnh nhẹ", icon: "🌧️", theme: "rainy" },
  67: { description: "Mưa lạnh to", icon: "🌧️", theme: "rainy" },
  71: { description: "Tuyết rơi nhẹ", icon: "🌨️", theme: "snowy" },
  73: { description: "Tuyết rơi vừa", icon: "🌨️", theme: "snowy" },
  75: { description: "Tuyết rơi dày", icon: "❄️", theme: "snowy" },
  77: { description: "Hạt tuyết", icon: "❄️", theme: "snowy" },
  80: { description: "Mưa rào nhẹ", icon: "🌦️", theme: "rainy" },
  81: { description: "Mưa rào vừa", icon: "🌧️", theme: "rainy" },
  82: { description: "Mưa rào rất to", icon: "⛈️", theme: "rainy" },
  85: { description: "Mưa tuyết nhẹ", icon: "🌨️", theme: "snowy" },
  86: { description: "Mưa tuyết to", icon: "🌨️", theme: "snowy" },
  95: { description: "Dông", icon: "⛈️", theme: "rainy" },
  96: { description: "Dông kèm mưa đá nhẹ", icon: "⛈️", theme: "rainy" },
  99: { description: "Dông kèm mưa đá to", icon: "⛈️", theme: "rainy" },
};

// Tra cứu an toàn: mã lạ -> giá trị mặc định, tránh lỗi "undefined".
export function getWeatherInfo(code) {
  return WMO_CODES[code] ?? { description: "Không xác định", icon: "❓", theme: "cloudy" };
}

// ---------- 5. Ngưỡng AQI (chuẩn US AQI) ----------
export const AQI_LEVELS = [
  { max: 50, label: "Tốt", color: "#2ecc71" },
  { max: 100, label: "Trung bình", color: "#f1c40f" },
  { max: 150, label: "Kém", color: "#e67e22" },
  { max: 200, label: "Xấu", color: "#e74c3c" },
  { max: 300, label: "Rất xấu", color: "#8e44ad" },
  { max: Infinity, label: "Nguy hại", color: "#7f1d1d" },
];

// Trả về cả nhãn lẫn màu; không có dữ liệu thì trả nhãn mặc định.
export function getAqiInfo(aqi) {
  if (typeof aqi !== "number" || Number.isNaN(aqi)) {
    return { label: "Không có dữ liệu", color: "#95a5a6" };
  }
  return AQI_LEVELS.find((level) => aqi <= level.max);
}

export function getAqiLevel(aqi) {
  return getAqiInfo(aqi).label;
}
