import {
    renderCurrent,
    showLoading,
    hideLoading,
    showError,
    hideError
} from "./ui.js";
import { getCurrentLocation } from "./geolocation.js";
import { applyTheme } from "./theme.js";
import { renderForecast } from "./forecast.js";
import { renderChart } from "./chart.js";
const mockData = {
    location: {
        name: "Hà Nội"
    },

    current: {
weatherCode: 0,
isDay: true,
description: "Trời quang",
        temp: 28,
        humidity: 75,
        windSpeed: 12,
        pressure: 1010,
        aqi: 85,
        aqiLevel: "Trung bình"
    }
};

renderCurrent(mockData);
applyTheme(0, true);

// Dữ liệu dự báo thử nghiệm
const mockDaily = [
    { date: "2026-12-11", tempMax: 28, tempMin: 20, weatherCode: 0 },
    { date: "2026-12-12", tempMax: 27, tempMin: 19, weatherCode: 2 },
    { date: "2026-12-13", tempMax: 25, tempMin: 18, weatherCode: 61 },
    { date: "2026-12-14", tempMax: 26, tempMin: 19, weatherCode: 3 },
    { date: "2026-12-15", tempMax: 29, tempMin: 21, weatherCode: 0 }
];

renderForecast(mockDaily);

// Dữ liệu biểu đồ 24 giờ thử nghiệm
const mockHourly = {
    labels: Array.from({ length: 24 }, (_, i) =>
        String(i).padStart(2, "0") + ":00"
    ),

    temps: [
        21, 20, 20, 19, 19, 20,
        21, 22, 23, 25, 26, 27,
        28, 29, 30, 29, 28, 27,
        26, 25, 24, 23, 22, 21
    ],

    humidity: [
        85, 86, 87, 88, 89, 88,
        85, 82, 79, 76, 73, 70,
        68, 65, 63, 65, 68, 71,
        74, 77, 80, 82, 84, 85
    ]
};

renderChart(mockHourly);
// Xử lý nút dùng vị trí của tôi
document.getElementById("location-btn").addEventListener("click", async () => {
    hideError();
    showLoading();

    try {
        const location = await getCurrentLocation();

        alert("Lấy vị trí thành công!");

    } catch (error) {
        showError(error.message);

    } finally {
        hideLoading();
    }
});

// Xử lý tìm kiếm thành phố
document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    hideError();

    const city = document.getElementById("city-input").value.trim();

    if (!city) {
        showError("Vui lòng nhập tên thành phố");
        return;
    }

    alert("Thành phố cần tìm: " + city);
});

