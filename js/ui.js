// Hàm cập nhật thông tin thời tiết
export function renderCurrent(data) {
    const current = data.current;
    const locationText = data.location.country
        ? `${data.location.name}, ${data.location.country}`
        : data.location.name;

    document.getElementById("weather-description").textContent =
        current.description ?? "--";

    document.getElementById("city-name").textContent = locationText;

    document.getElementById("temperature").textContent =
        current.temp + "°C";

    document.getElementById("humidity").textContent =
        current.humidity + "%";

    document.getElementById("wind-speed").textContent =
        current.windSpeed + " km/h";

    const aqiElement = document.getElementById("aqi-value");
    aqiElement.textContent = current.aqi ?? "--";
    aqiElement.title = current.aqiLevel ?? "Chưa có dữ liệu";

    document.getElementById("feels-like").textContent =
        (current.feelsLike ?? current.temp) + "°C";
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