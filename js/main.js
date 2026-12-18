import {
    showLoading,
    hideLoading,
    showError,
    hideError
} from "./ui.js";

import { getCurrentLocation } from "./geolocation.js";
import { applyTheme } from "./theme.js";
import { renderHero } from "./hero.js";
import { renderForecast } from "./forecast.js";
import { renderMetrics } from "./metrics.js";
import { renderChart } from "./chart.js";
import { searchCity, getWeatherData } from "./api.js";

// Lấy các phần tử HTML
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const locationBtn = document.getElementById("location-btn");
const searchBtn = searchForm.querySelector("button");

// Ngăn thao tác liên tục khi đang tải
let isLoading = false;

function setLoading(status) {
    isLoading = status;
    searchBtn.disabled = status;
    locationBtn.disabled = status;

    if (status) {
        showLoading();
    } else {
        hideLoading();
    }
}

// Hiển thị toàn bộ dữ liệu thời tiết
function renderAll(data) {
    renderHero(data);
    renderForecast(data.daily);
    renderMetrics(data.current, data.daily[0]);
    renderChart(data.hourly);

    applyTheme(
        data.current.weatherCode,
        data.current.isDay
    );
}

// Tải thời tiết theo tên thành phố
async function loadCity(city) {
    if (isLoading) return;

    hideError();
    setLoading(true);

    try {
        const location = await searchCity(city);

        const data = await getWeatherData(
            location.lat,
            location.lon
        );

        data.location = location;

        renderAll(data);

        localStorage.setItem("lastCity", city);
        cityInput.value = city;

    } catch (error) {
        showError(
            navigator.onLine
                ? error.message
                : "Không có kết nối Internet"
        );

    } finally {
        setLoading(false);
    }
}

// Xử lý tìm kiếm thành phố
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Vui lòng nhập tên thành phố");
        return;
    }

    await loadCity(city);
});

// Xử lý nút dùng vị trí của tôi
locationBtn.addEventListener("click", async () => {
    if (isLoading) return;

    hideError();
    setLoading(true);

    try {
        const location = await getCurrentLocation();

        const data = await getWeatherData(
            location.lat,
            location.lon
        );

        data.location.name = "Vị trí hiện tại";

        renderAll(data);

    } catch (error) {
        showError(
            navigator.onLine
                ? error.message
                : "Không có kết nối Internet"
        );

    } finally {
        setLoading(false);
    }
});

// Tự động tải thời tiết khi mở website
const lastCity = localStorage.getItem("lastCity") || "Hà Nội";

// Theme mặc định trong lúc chờ API (gắn lên window để tiện kiểm thử trong Console)
window.applyTheme = applyTheme;
applyTheme(3, true);

cityInput.value = lastCity;
loadCity(lastCity);