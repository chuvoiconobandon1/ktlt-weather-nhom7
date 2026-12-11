import { getWeatherIcon } from "./icons.js";
// Hàm cập nhật thông tin thời tiết
export function renderCurrent(data) {
    const current = data.current;
    document.getElementById("weather-icon").textContent =
        getWeatherIcon(current.weatherCode, current.isDay);

    document.getElementById("weather-description").textContent =
        current.description ?? "--";
    document.getElementById("city-name").textContent =
        data.location.name;

    document.getElementById("temperature").textContent =
        current.temp + "°C";

    document.getElementById("humidity").textContent =
        current.humidity + "%";

    document.getElementById("wind-speed").textContent =
        current.windSpeed + " km/h";

    document.getElementById("pressure").textContent =
        current.pressure + " hPa";

    document.getElementById("aqi-value").textContent =
        current.aqi ?? "--";

    document.getElementById("aqi-level").textContent =
        current.aqiLevel ?? "Chưa có dữ liệu";
}

// Hiển thị trạng thái đang tải
export function showLoading() {
    document.getElementById("loading").hidden = false;
}

// Ẩn trạng thái đang tải
export function hideLoading() {
    document.getElementById("loading").hidden = true;
}

// Hiển thị lỗi
export function showError(message) {
    const error = document.getElementById("error-message");

    error.textContent = message;
    error.hidden = false;
}

// Ẩn thông báo lỗi
export function hideError() {
    document.getElementById("error-message").hidden = true;
}