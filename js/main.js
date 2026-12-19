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
import {
    searchCity,
    searchCities,
    getWeatherData,
    getWeatherByCoords
} from "./api.js";

// Lấy các phần tử HTML
const searchSection = document.getElementById("search-section");
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const locationBtn = document.getElementById("location-btn");
const searchBtn = searchForm.querySelector("button");
const suggestionsList = document.getElementById("city-suggestions");

// Ngăn thao tác liên tục khi đang tải
let isLoading = false;
let suggestTimer = null;
let suggestRequestId = 0;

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

function hideSuggestions() {
    if (!suggestionsList) return;
    suggestionsList.hidden = true;
    suggestionsList.innerHTML = "";
}

function renderSuggestions(cities) {
    if (!suggestionsList) return;
    suggestionsList.innerHTML = "";

    cities.forEach((city) => {
        const item = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "suggestion-item";
        btn.setAttribute("role", "option");

        const nameEl = document.createElement("span");
        nameEl.className = "suggestion-name";
        nameEl.textContent = city.name;

        const metaParts = [city.admin1, city.country].filter(Boolean);
        if (metaParts.length > 0) {
            const metaEl = document.createElement("span");
            metaEl.className = "suggestion-meta";
            metaEl.textContent = metaParts.join(", ");
            btn.append(nameEl, metaEl);
        } else {
            btn.append(nameEl);
        }

        btn.addEventListener("click", () => {
            hideSuggestions();
            loadLocation(city);
        });

        item.append(btn);
        suggestionsList.append(item);
    });

    suggestionsList.hidden = cities.length === 0;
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

// Tải thời tiết theo đối tượng địa điểm đã chọn (từ gợi ý hoặc searchCity)
async function loadLocation(location) {
    if (isLoading) return;

    hideError();
    hideSuggestions();
    setLoading(true);

    try {
        const data = await getWeatherData(
            location.lat,
            location.lon,
            location
        );

        renderAll(data);

        localStorage.setItem("lastCity", location.name);
        cityInput.value = location.name;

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

// Tải thời tiết theo tên thành phố
async function loadCity(city) {
    if (isLoading) return;

    hideError();
    hideSuggestions();
    setLoading(true);

    try {
        const location = await searchCity(city);

        const data = await getWeatherData(
            location.lat,
            location.lon,
            location
        );

        renderAll(data);

        localStorage.setItem("lastCity", city);
        cityInput.value = location.name || city;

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

// Gợi ý thành phố khi người dùng nhập (debounce 300ms)
cityInput.addEventListener("input", () => {
    clearTimeout(suggestTimer);
    const query = cityInput.value.trim();

    if (query.length < 2) {
        hideSuggestions();
        return;
    }

    const requestId = ++suggestRequestId;
    suggestTimer = setTimeout(async () => {
        try {
            const cities = await searchCities(query);
            if (requestId === suggestRequestId && document.activeElement === cityInput) {
                renderSuggestions(cities);
            }
        } catch {
            if (requestId === suggestRequestId) {
                hideSuggestions();
            }
        }
    }, 300);
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        hideSuggestions();
    }
});

document.addEventListener("click", (event) => {
    if (searchSection && !searchSection.contains(event.target)) {
        hideSuggestions();
    }
});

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
    hideSuggestions();
    setLoading(true);

    try {
        const coords = await getCurrentLocation();
        const data = await getWeatherByCoords(coords.lat, coords.lon);

        renderAll(data);
        if (data.location.name) {
            cityInput.value = data.location.name;
        }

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

// Theme mặc định trong lúc chờ API
applyTheme(3, true);

cityInput.value = lastCity;
loadCity(lastCity);
