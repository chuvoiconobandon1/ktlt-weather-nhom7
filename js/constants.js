export const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

export const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast";

export const AQI_URL =
    "https://air-quality-api.open-meteo.com/v1/air-quality";

// Phân loại chất lượng không khí
export function getAQILevel(aqi) {
    if (aqi == null) return "Chưa có dữ liệu";
    if (aqi <= 50) return "Tốt";
    if (aqi <= 100) return "Trung bình";
    if (aqi <= 150) return "Không tốt cho nhóm nhạy cảm";
    if (aqi <= 200) return "Không tốt";
    if (aqi <= 300) return "Rất không tốt";
    return "Nguy hại";
}

// Mô tả thời tiết
export function getWeatherDescription(code) {
    if (code === 0) return "Trời quang";
    if (code === 1) return "Ít mây";
    if (code === 2) return "Có mây";
    if (code === 3) return "Nhiều mây";
    if ([45, 48].includes(code)) return "Sương mù";
    if (code >= 51 && code <= 57) return "Mưa phùn";
    if (code >= 61 && code <= 67) return "Mưa";
    if (code >= 71 && code <= 77) return "Tuyết";
    if (code >= 80 && code <= 82) return "Mưa rào";
    if ([85, 86].includes(code)) return "Mưa tuyết";
    if (code >= 95) return "Giông";
    return "Chưa xác định";
}