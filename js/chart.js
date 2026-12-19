// Biến module: giữ biểu đồ đang hiển thị để destroy() trước khi vẽ lại
let weatherChart = null;

// Màu chữ/lưới sáng, hợp với thẻ kính mờ trên nền ảnh/gradient tối
const COLORS = {
  text: 'rgba(255, 255, 255, 0.88)',
  muted: 'rgba(255, 255, 255, 0.68)',
  grid: 'rgba(255, 255, 255, 0.14)',
  temp: '#ffb347',
  tempFill: 'rgba(255, 179, 71, 0.18)',
  humidity: 'rgba(125, 211, 252, 0.34)',
  humidityBorder: 'rgba(186, 230, 253, 0.65)'
};

export function renderChart(hourly) {
  const canvas = document.getElementById('weather-chart');
  if (!canvas) return;

  if (weatherChart) {
    weatherChart.destroy();
    weatherChart = null;
  }

  const isMobile = window.innerWidth < 768;
  const minTemp = Math.floor(Math.min(...hourly.temps)) - 1;
  const maxTemp = Math.ceil(Math.max(...hourly.temps)) + 1;

  Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
  Chart.defaults.color = COLORS.muted;

  weatherChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: hourly.labels,
      datasets: [
        {
          type: 'line',
          label: 'Nhiệt độ (°C)',
          data: hourly.temps,
          yAxisID: 'yTemp',
          order: 0, // vẽ phía trên cột
          borderColor: COLORS.temp,
          backgroundColor: COLORS.tempFill,
          pointBackgroundColor: COLORS.temp,
          pointBorderColor: '#fff',
          pointBorderWidth: 1.5,
          pointRadius: isMobile ? 2 : 4,
          pointHoverRadius: 6,
          borderWidth: 3,
          tension: 0.4,
          fill: false
        },
        {
          type: 'bar',
          label: 'Độ ẩm (%)',
          data: hourly.humidity,
          yAxisID: 'yHumidity',
          order: 1,
          backgroundColor: COLORS.humidity,
          borderColor: COLORS.humidityBorder,
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.65,
          categoryPercentage: 0.9
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { top: 4, right: 4 } },
      plugins: {
        title: {
          display: true,
          text: isMobile
            ? 'Nhiệt độ & độ ẩm theo giờ'
            : 'Nhiệt độ (đường) và độ ẩm (cột) theo giờ',
          color: COLORS.text,
          font: { size: isMobile ? 12 : 13, weight: '600' },
          padding: { bottom: 8 }
        },
        legend: {
          position: 'top',
          align: isMobile ? 'center' : 'end',
          labels: {
            color: COLORS.text,
            usePointStyle: true,
            boxWidth: 8,
            boxHeight: 8,
            padding: isMobile ? 10 : 14
          }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            title: (items) => 'Lúc ' + items[0].label,
            label: (ctx) => {
              const unit = ctx.dataset.yAxisID === 'yTemp' ? '°C' : '%';
              return ` ${ctx.dataset.label.split(' (')[0]}: ${ctx.parsed.y}${unit}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: COLORS.grid },
          ticks: {
            color: COLORS.muted,
            autoSkip: true,
            maxTicksLimit: isMobile ? 5 : 8,
            maxRotation: 0
          },
          title: { display: !isMobile, text: 'Giờ', color: COLORS.muted }
        },
        yTemp: {
          type: 'linear',
          position: 'left',
          min: minTemp,
          max: maxTemp,
          grid: { color: COLORS.grid },
          border: { display: false },
          ticks: { color: COLORS.muted, callback: (v) => v + '°', maxTicksLimit: 6 },
          title: { display: !isMobile, text: 'Nhiệt độ (°C)', color: COLORS.muted }
        },
        yHumidity: {
          type: 'linear',
          position: 'right',
          min: 0,
          max: 100,
          grid: { drawOnChartArea: false },
          border: { display: false },
          ticks: { color: COLORS.muted, callback: (v) => v + '%', stepSize: 20 },
          title: { display: !isMobile, text: 'Độ ẩm (%)', color: COLORS.muted }
        }
      }
    }
  });
}
