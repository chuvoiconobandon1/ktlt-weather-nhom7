# Real-Time Weather & Air Quality Dashboard

Ứng dụng web hiển thị thời tiết và chất lượng không khí theo thời gian thực.
Môn: Kỹ thuật lập trình trên JavaScript, Nhóm 7.

## Tính năng
- Tìm theo tên thành phố hoặc dùng vị trí hiện tại (Geolocation API)
- Thời tiết hiện tại: nhiệt độ, độ ẩm, gió, áp suất, AQI (PM2.5, PM10)
- Dự báo 5-7 ngày
- Biểu đồ nhiệt độ và độ ẩm 24 giờ (Chart.js)
- Giao diện đổi theo thời tiết và ngày/đêm (sunny, cloudy, rainy, night)
- Xử lý lỗi: sai tên thành phố, từ chối vị trí, mất mạng

## Cách chạy
1. Clone repo: `git clone https://github.com/chuvoiconobandon1/ktlt-weather-nhom7.git`
2. Mở thư mục bằng VS Code, cài extension **Live Server**
3. Bấm **Go Live** (không mở file trực tiếp, vì `fetch` cần chạy qua server)
4. [Nếu có API key: ghi cách cấu hình trong `constants.js`]

## Cấu trúc thư mục
```
index.html          Trang chính
css/
  base.css          Reset, font, layout, hero, dự báo, chỉ số phụ
  themes.css        4 theme nền ảnh mờ: sunny, cloudy, rainy, night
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
images/             Ảnh nền 4 trạng thái thời tiết
docs/screenshots/   Ảnh minh họa 4 theme
```

## Theme
`applyTheme(weatherCode, isDay)` ánh xạ mã thời tiết WMO sang class trên `<body>`:

| Điều kiện | Class |
|---|---|
| Ban đêm (`isDay = false`) | `theme-night` |
| Mã 0, 1 (ban ngày) | `theme-sunny` |
| Mã 2, 3, 45, 48, tuyết (ban ngày) | `theme-cloudy` |
| Mã 51-67, 80-82, 95-99 (ban ngày) | `theme-rainy` |

| Sunny | Cloudy |
|---|---|
| ![sunny](docs/screenshots/theme-sunny.png) | ![cloudy](docs/screenshots/theme-cloudy.png) |
| **Rainy** | **Night** |
| ![rainy](docs/screenshots/theme-rainy.png) | ![night](docs/screenshots/theme-night.png) |

## Phân công
| Thành viên | Phần việc | Nhánh |
|---|---|---|
| Nguyễn Đoan Trang | API thời tiết và AQI (`api.js`, `constants.js`) | [tên nhánh] |
| Nguyễn Thị Kiều Trang | Giao diện, điều phối (`index.html`, `ui.js`, `main.js`, `geolocation.js`) | feature/ui |
| Trần Huyền Trang | Dự báo nhiều ngày, biểu đồ 24h (`chart.js`) | feature/forecast, feature/chart |
| Nguyễn Lâm Bảo Uyên | Theme, CSS, QA, tài liệu | feature/theme |

## Công nghệ
HTML, CSS (flex/grid, biến CSS), JavaScript (ES modules, async/await, Promise.all), Chart.js, [tên API thời tiết và AQI].