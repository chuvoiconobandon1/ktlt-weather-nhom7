import {
    GEOCODING_URL,
    WEATHER_URL,
    AQI_URL,
    getAQILevel,
    getWeatherDescription
} from "./constants.js";

// Hàm lấy dữ liệu JSON từ API
async function fetchJSON(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Không thể lấy dữ liệu từ API");
    }

    return await response.json();
}

// Tìm kiếm thành phố
export async function searchCity(name) {
    const params = new URLSearchParams({
        name: name,
        count: 1,
        language: "vi",
        format: "json"
    });

    const data = await fetchJSON(
        `${GEOCODING_URL}?${params}`
    );

    if (!data.results || data.results.length === 0) {
        throw new Error("Không tìm thấy thành phố");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Lấy dữ liệu thời tiết và AQI
export async function getWeatherData(lat, lon) {
    const weatherParams = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,pressure_msl,weather_code,is_day",
        hourly: "temperature_2m,relative_humidity_2m",
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        timezone: "auto",
        forecast_days: 5
    });

    const aqiParams = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: "us_aqi",
        timezone: "auto"
    });

    // Gọi đồng thời hai API
    const [weather, air] = await Promise.all([
        fetchJSON(`${WEATHER_URL}?${weatherParams}`),
        fetchJSON(`${AQI_URL}?${aqiParams}`)
    ]);

    const current = weather.current;
    const aqi = air.current?.us_aqi ?? null;

    // Lấy 24 giờ bắt đầu từ giờ hiện tại
    const currentHour = current.time ? `${current.time.slice(0, 13)}:00` : "";
    const exactIndex = weather.hourly.time.indexOf(currentHour);
    const nextIndex = weather.hourly.time.findIndex(time => time >= currentHour);
    const startIndex = exactIndex >= 0 ? exactIndex : (nextIndex >= 0 ? nextIndex : 0);

    // Chuẩn hóa dữ liệu
    return {
        location: {
            name: "Vị trí hiện tại",
            country: "",
            lat: lat,
            lon: lon
        },

        current: {
            temp: current.temperature_2m,
            feelsLike: current.apparent_temperature,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            pressure: current.pressure_msl,
            weatherCode: current.weather_code,
            isDay: current.is_day === 1,
            description: getWeatherDescription(
                current.weather_code
            ),
            aqi: aqi,
            aqiLevel: getAQILevel(aqi)
        },

        daily: weather.daily.time.map((date, i) => ({
            date: date,
            tempMax: weather.daily.temperature_2m_max[i],
            tempMin: weather.daily.temperature_2m_min[i],
            weatherCode: weather.daily.weather_code[i]
        })),

        hourly: {
            labels: weather.hourly.time
                .slice(startIndex, startIndex + 24)
                .map(time => time.split("T")[1]),

            temps: weather.hourly.temperature_2m
                .slice(startIndex, startIndex + 24),

            humidity: weather.hourly.relative_humidity_2m
                .slice(startIndex, startIndex + 24)
        }
    };
}