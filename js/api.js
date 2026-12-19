import {
    GEOCODING_URL,
    REVERSE_GEOCODING_URL,
    WEATHER_URL,
    AQI_URL,
    FORECAST_DAYS,
    HOURLY_COUNT,
    SEARCH_RESULT_COUNT,
    REQUEST_TIMEOUT_MS,
    DEFAULT_LOCATION_NAME,
    getAQILevel,
    getWeatherDescription
} from "./constants.js";

// Hàm lấy dữ liệu JSON có timeout và thông báo lỗi tiếng Việt
async function fetchJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
        response = await fetch(url, { signal: controller.signal });
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("Máy chủ phản hồi quá lâu. Vui lòng thử lại sau.");
        }
        throw new Error("Không có kết nối Internet. Vui lòng kiểm tra mạng và thử lại.");
    } finally {
        clearTimeout(timer);
    }

    if (!response.ok) {
        if (response.status === 429) {
            throw new Error("Gọi dữ liệu quá nhiều lần. Vui lòng đợi một lát rồi thử lại.");
        }
        throw new Error(`Không thể lấy dữ liệu từ API (mã ${response.status}).`);
    }

    try {
        return await response.json();
    } catch {
        throw new Error("Dữ liệu trả về không hợp lệ.");
    }
}

function buildUrl(baseUrl, params) {
    return `${baseUrl}?${new URLSearchParams(params).toString()}`;
}

function parseCoords(lat, lon) {
    const latitude = Number(lat);
    const longitude = Number(lon);
    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 || latitude > 90 ||
        longitude < -180 || longitude > 180
    ) {
        throw new Error("Tọa độ không hợp lệ.");
    }
    return { latitude, longitude };
}

function assertWeatherComplete(weather) {
    const ok =
        weather &&
        weather.current &&
        weather.hourly &&
        weather.daily &&
        Array.isArray(weather.hourly.time) &&
        Array.isArray(weather.daily.time) &&
        weather.current.temperature_2m != null &&
        weather.current.relative_humidity_2m != null &&
        weather.current.weather_code != null;

    if (!ok) {
        throw new Error("Dữ liệu thời tiết trả về bị thiếu. Vui lòng thử lại.");
    }
}

// Tìm nhiều thành phố gợi ý (tối đa count kết quả)
export async function searchCities(name, count = SEARCH_RESULT_COUNT) {
    const query = String(name ?? "").trim();
    if (!query) {
        throw new Error("Vui lòng nhập tên thành phố.");
    }

    const data = await fetchJSON(
        buildUrl(GEOCODING_URL, {
            name: query,
            count,
            language: "vi",
            format: "json"
        })
    );

    if (!data.results || data.results.length === 0) {
        throw new Error(`Không tìm thấy thành phố "${query}".`);
    }

    return data.results.map((city) => ({
        name: city.name,
        country: city.country ?? "",
        admin1: city.admin1 ?? "",
        lat: city.latitude,
        lon: city.longitude
    }));
}

// Tìm kiếm thành phố (trả về kết quả phù hợp nhất)
export async function searchCity(name) {
    const [city] = await searchCities(name, 1);
    return {
        name: city.name,
        country: city.country,
        lat: city.lat,
        lon: city.lon
    };
}

// Tra tên thành phố từ tọa độ (dùng cho Geolocation, không bao giờ ném lỗi)
export async function reverseGeocode(lat, lon) {
    const { latitude, longitude } = parseCoords(lat, lon);
    try {
        const data = await fetchJSON(
            buildUrl(REVERSE_GEOCODING_URL, {
                latitude,
                longitude,
                localityLanguage: "vi"
            })
        );
        const name =
            data.city ||
            data.locality ||
            data.principalSubdivision ||
            DEFAULT_LOCATION_NAME;
        return {
            name,
            country: data.countryName ?? "",
            lat: latitude,
            lon: longitude
        };
    } catch {
        return {
            name: DEFAULT_LOCATION_NAME,
            country: "",
            lat: latitude,
            lon: longitude
        };
    }
}

// Lấy dữ liệu thời tiết và chất lượng không khí (chạy song song)
export async function getWeatherData(lat, lon, place = {}) {
    const { latitude, longitude } = parseCoords(lat, lon);

    const weatherUrl = buildUrl(WEATHER_URL, {
        latitude,
        longitude,
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,pressure_msl,weather_code,is_day",
        hourly: "temperature_2m,relative_humidity_2m",
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        timezone: "auto",
        forecast_days: FORECAST_DAYS
    });

    const aqiUrl = buildUrl(AQI_URL, {
        latitude,
        longitude,
        current: "us_aqi",
        timezone: "auto"
    });

    // AQI là dữ liệu bổ sung: nếu riêng API AQI lỗi thì vẫn hiển thị thời tiết
    const [weather, air] = await Promise.all([
        fetchJSON(weatherUrl),
        fetchJSON(aqiUrl).catch(() => null)
    ]);

    assertWeatherComplete(weather);

    const current = weather.current;
    const aqi = air?.current?.us_aqi ?? null;

    // Lấy 24 giờ bắt đầu từ giờ hiện tại
    const currentHour = current.time ? `${current.time.slice(0, 13)}:00` : "";
    const exactIndex = weather.hourly.time.indexOf(currentHour);
    const nextIndex = weather.hourly.time.findIndex((time) => time >= currentHour);
    const startIndex = exactIndex >= 0 ? exactIndex : (nextIndex >= 0 ? nextIndex : 0);

    return {
        location: {
            name: place.name ?? DEFAULT_LOCATION_NAME,
            country: place.country ?? "",
            lat: latitude,
            lon: longitude
        },

        current: {
            temp: current.temperature_2m,
            feelsLike: current.apparent_temperature ?? null,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            pressure: current.pressure_msl,
            weatherCode: current.weather_code,
            isDay: current.is_day === 1,
            description: getWeatherDescription(current.weather_code),
            aqi,
            aqiLevel: getAQILevel(aqi),
            time: current.time ?? null
        },

        daily: weather.daily.time.map((date, i) => ({
            date,
            tempMax: weather.daily.temperature_2m_max[i],
            tempMin: weather.daily.temperature_2m_min[i],
            weatherCode: weather.daily.weather_code[i]
        })),

        hourly: {
            labels: weather.hourly.time
                .slice(startIndex, startIndex + HOURLY_COUNT)
                .map((time) => time.split("T")[1]),
            temps: weather.hourly.temperature_2m
                .slice(startIndex, startIndex + HOURLY_COUNT),
            humidity: weather.hourly.relative_humidity_2m
                .slice(startIndex, startIndex + HOURLY_COUNT)
        }
    };
}

// Hàm tiện dụng: tìm theo tên thành phố rồi lấy thời tiết
export async function getWeatherByCity(name) {
    const location = await searchCity(name);
    return getWeatherData(location.lat, location.lon, location);
}

// Hàm tiện dụng: tra tên vị trí và lấy thời tiết song song từ tọa độ
export async function getWeatherByCoords(lat, lon) {
    const { latitude, longitude } = parseCoords(lat, lon);
    const [place, data] = await Promise.all([
        reverseGeocode(latitude, longitude),
        getWeatherData(latitude, longitude)
    ]);
    data.location = {
        ...data.location,
        name: place.name,
        country: place.country
    };
    return data;
}
