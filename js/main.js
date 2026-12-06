import {
    renderCurrent,
    showLoading,
    hideLoading,
    showError,
    hideError
} from "./ui.js";
import { getCurrentLocation } from "./geolocation.js";

const mockData = {
    location: {
        name: "Hà Nội"
    },

    current: {
        temp: 28,
        humidity: 75,
        windSpeed: 12,
        pressure: 1010,
        aqi: 85,
        aqiLevel: "Trung bình"
    }
};

renderCurrent(mockData);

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

