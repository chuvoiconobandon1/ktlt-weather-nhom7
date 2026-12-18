# Real-Time Weather & Air Quality Dashboard

Ứng dụng web hiển thị thời tiết và chất lượng không khí theo thời gian thực.
Môn: Kỹ thuật lập trình trên JavaScript, Nhóm 7.

## Tính năng
- Tìm theo tên thành phố hoặc dùng vị trí hiện tại (Geolocation API)
- Thời tiết hiện tại: nhiệt độ, icon, mô tả, độ ẩm, gió, áp suất, cao/thấp trong ngày, AQI
- Dự báo 5 ngày kèm thanh dải nhiệt độ
- Biểu đồ nhiệt độ và độ ẩm 24 giờ tính từ giờ hiện tại (Chart.js)
- Giao diện đổi theo thời tiết và ngày/đêm (`sunny`, `cloudy`, `rainy`, `snow`, `night`)
- Xử lý lỗi: sai tên thành phố, ô tìm trống, từ chối quyền vị trí, mất mạng

## Cách chạy
1. Clone repo: `git clone https://github.com/chuvoiconobandon1/ktlt-weather-nhom7.git`
2. Mở thư mục bằng VS Code, cài extension **Live Server**
3. Bấm **Go Live** (không mở file trực tiếp, vì `fetch` và ES modules cần chạy qua HTTP server)
4. Không cần API key (dùng API công khai Open-Meteo)

## Cấu trúc thư mục
```
index.html          Trang chính
css/
  base.css          Reset, font, layout, hero, dự báo, chỉ số phụ
  themes.css        5 theme nền ảnh mờ: sunny, cloudy, rainy, snow, night
js/
  api.js            Gọi API Open-Meteo (thời tiết, AQI, geocoding)
  constants.js      URL API, bảng mô tả thời tiết, mức AQI
  geolocation.js    Lấy vị trí hiện tại (Geolocation API)
  icons.js          Ánh xạ mã WMO sang icon và tên tiếng Việt
  hero.js           Hiển thị khối thời tiết chính (Hero)
  forecast.js       Hiển thị dự báo 5 ngày kèm thanh dải nhiệt độ
  metrics.js        Hiển thị thẻ gió, độ ẩm, áp suất, cao/thấp, AQI
  chart.js          Vẽ biểu đồ nhiệt độ & độ ẩm 24h (Chart.js)
  theme.js          Áp dụng theme theo mã thời tiết & ngày/đêm
  ui.js             Trạng thái loading và thông báo lỗi
  main.js           Điều phối sự kiện và luồng dữ liệu
images/             Ảnh nền trạng thái thời tiết
docs/screenshots/   Ảnh minh họa 4 theme
```

## Theme
`applyTheme(weatherCode, isDay)` ánh xạ mã thời tiết WMO sang class trên `<body>`:

| Điều kiện | Class |
|---|---|
| Ban đêm (`isDay = false`) | `theme-night` |
| Mã 0, 1 (ban ngày) | `theme-sunny` |
| Mã 2, 3, 45, 48 (ban ngày) | `theme-cloudy` |
| Mã 51–67, 80–82, 95–99 (ban ngày) | `theme-rainy` |
| Mã 71–77, 85, 86 (ban ngày) | `theme-snow` |

| Sunny | Cloudy |
|---|---|
| ![sunny](docs/screenshots/theme-sunny.png) | ![cloudy](docs/screenshots/theme-cloudy.png) |
| **Rainy** | **Night** |
| ![rainy](docs/screenshots/theme-rainy.png) | ![night](docs/screenshots/theme-night.png) |

## Phân công
| Thành viên | Phần việc | Nhánh |
|---|---|---|
| Nguyễn Đoan Trang | API thời tiết và AQI (`api.js`, `constants.js`) | `feature/api` |
| Nguyễn Thị Kiều Trang | Giao diện, điều phối (`index.html`, `main.js`, `ui.js`, `geolocation.js`) | `feature/ui` |
| Trần Huyền Trang | Dự báo 5 ngày, biểu đồ 24h (`chart.js`, `forecast.js`, `icons.js`, `metrics.js`, `hero.js`) | `feature/forecast`, `feature/chart` |
| Nguyễn Lâm Bảo Uyên | Theme, CSS, QA, tài liệu (`base.css`, `themes.css`, `theme.js`, `README.md`) | `feature/theme` |

## Công nghệ
HTML, CSS (Flexbox/Grid, biến CSS, Glassmorphism), JavaScript (ES modules, `async/await`, `Promise.all`), Chart.js 4, Open-Meteo (Forecast, Geocoding & Air Quality API).

## Credits
- **Dữ liệu thời tiết & AQI:** [Open-Meteo](https://open-meteo.com/) (miễn phí, không yêu cầu API key).
- **Biểu đồ:** [Chart.js](https://www.chartjs.org/).
- **Font chữ:** Google Fonts (`Baloo 2`, `Plus Jakarta Sans`).
- **Ảnh nền thời tiết (`images/`):**
  - `images/sunny.jpg`, `images/cloudy.jpg`, `images/rainy.jpg`, `images/night.avif`: ảnh minh họa bầu trời nắng, nhiều mây, mưa giông và ban đêm do nhóm tổng hợp phục vụ bài tập học phần Kỹ thuật lập trình.
