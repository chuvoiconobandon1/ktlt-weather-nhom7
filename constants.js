// js/constants.js — Người A
// Mục đích: gom TẤT CẢ hằng số vào một chỗ. Muốn đổi URL, số ngày dự báo,
// ngưỡng AQI... chỉ sửa ở đây, không phải đi tìm trong nhiều file.
// "export" giúp các file khác (api.js, ui.js, theme.js...) import lại được.

// ---------- 1. URL của 3 API Open-Meteo ----------
export const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
export const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

// ---------- 2. Cấu hình chung ----------
export const FORECAST_DAYS = 5;      // dự báo 5 ngày (đã chốt ngày 30/11)
export const HOURLY_COUNT = 24;      // biểu đồ hiển thị 24 giờ tới
export const REQUEST_TIMEOUT_MS = 8000; // quá 8 giây thì huỷ request (dùng ở api.js)

// ---------- 3. Bảng mã thời tiết WMO ----------
// Open-Meteo trả về weather_code là SỐ (0, 61, 95...). Giao diện cần chữ + icon + theme.
// theme chỉ có 3 giá trị: "sunny" | "cloudy" | "rainy".
// Theme "night" KHÔNG nằm ở đây vì nó phụ thuộc isDay (người D xử lý trong applyTheme).
export const WMO_CODES = {
  0: { description: "Trời quang", theme: "sunny" },
  1: { description: "Gần như quang đãng", theme: "sunny" },
  2: { description: "Có mây rải rác", theme: "cloudy" },
  3: { description: "Nhiều mây", theme: "cloudy" },
  45: { description: "Sương mù", theme: "cloudy" },
  48: { description: "Sương mù đóng băng", theme: "cloudy" },
  51: { description: "Mưa phùn nhẹ", theme: "rainy" },
  53: { description: "Mưa phùn vừa", theme: "rainy" },
  55: { description: "Mưa phùn dày", theme: "rainy" },
  56: { description: "Mưa phùn lạnh nhẹ", theme: "rainy" },
  57: { description: "Mưa phùn lạnh dày", theme: "rainy" },
  61: { description: "Mưa nhẹ", theme: "rainy" },
  63: { description: "Mưa vừa", theme: "rainy" },
  65: { description: "Mưa to", theme: "rainy" },
  66: { description: "Mưa lạnh nhẹ", theme: "rainy" },
  67: { description: "Mưa lạnh to", theme: "rainy" },
  71: { description: "Tuyết rơi nhẹ", theme: "cloudy" },
  73: { description: "Tuyết rơi vừa", theme: "cloudy" },
  75: { description: "Tuyết rơi dày", theme: "cloudy" },
  77: { description: "Hạt tuyết", theme: "cloudy" },
  80: { description: "Mưa rào nhẹ", theme: "rainy" },
  81: { description: "Mưa rào vừa", theme: "rainy" },
  82: { description: "Mưa rào rất to", theme: "rainy" },
  85: { description: "Mưa tuyết nhẹ", theme: "cloudy" },
  86: { description: "Mưa tuyết to", theme: "cloudy" },
  95: { description: "Dông", theme: "rainy" },
  96: { description: "Dông kèm mưa đá nhẹ", theme: "rainy" },
  99: { description: "Dông kèm mưa đá to", theme: "rainy" },
};

// Hàm tra cứu an toàn: nếu gặp mã lạ không có trong bảng thì trả giá trị mặc định
// thay vì để web bị lỗi "undefined".
export function getWeatherInfo(code) {
  return WMO_CODES[code] ?? { description: "Không xác định", theme: "cloudy" };
}

// ---------- 4. Ngưỡng AQI (chuẩn US AQI) ----------
// Mỗi mục: max = giá trị tối đa của mức đó. Duyệt từ thấp lên cao, gặp mức đầu tiên
// mà aqi <= max thì dừng. color để người D/B tô màu huy hiệu AQI.
export const AQI_LEVELS = [
  { max: 50, label: "Tốt", color: "#2ecc71" },
  { max: 100, label: "Trung bình", color: "#f1c40f" },
  { max: 150, label: "Kém", color: "#e67e22" },
  { max: 200, label: "Xấu", color: "#e74c3c" },
  { max: 300, label: "Rất xấu", color: "#8e44ad" },
  { max: Infinity, label: "Nguy hại", color: "#7f1d1d" },
];

// aqi = null/undefined (không lấy được dữ liệu) -> trả "Không có dữ liệu".
export function getAqiLevel(aqi) {
  if (typeof aqi !== "number" || Number.isNaN(aqi)) return "Không có dữ liệu";
  return AQI_LEVELS.find((level) => aqi <= level.max).label;
}
