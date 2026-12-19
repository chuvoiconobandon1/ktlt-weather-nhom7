let weatherChart = null;
Chart.defaults.color = 'rgba(255, 255, 255, 0.92)';

export function renderChart(hourly) {
  const canvas = document.getElementById('weather-chart');
  if (weatherChart) {
    weatherChart.destroy();
  }

  const isMobile = window.innerWidth < 768;

  weatherChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: hourly.labels,
      datasets: [
        {
          label: 'Nhiệt độ (°C)',
          data: hourly.temps,
          borderColor: '#fbbf24',
          backgroundColor: 'rgba(251, 191, 36, 0.2)',
          pointRadius: isMobile ? 2 : 3,
          pointHoverRadius: 5,
          borderWidth: 2.5,
          yAxisID: 'yTemp',
          tension: 0.35
        },
        {
          label: 'Độ ẩm (%)',
          data: hourly.humidity,
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96, 165, 250, 0.2)',
          pointRadius: isMobile ? 2 : 3,
          pointHoverRadius: 5,
          borderWidth: 2.5,
          yAxisID: 'yHumidity',
          tension: 0.35
        }
      ]
    },
    options: {
      color: 'rgba(255, 255, 255, 0.92)',
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: isMobile ? 10 : 14,
            font: { size: isMobile ? 11 : 12 }
          }
        },
        title: {
          display: false
        }
      },
      scales: {
        x: {
          ticks: {
            maxTicksLimit: isMobile ? 6 : 12,
            maxRotation: 0,
            font: { size: isMobile ? 10 : 11 },
            color: 'rgba(255, 255, 255, 0.8)'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        yTemp: {
          type: 'linear',
          position: 'left',
          title: {
            display: !isMobile,
            text: 'Nhiệt độ (°C)',
            color: 'rgba(255, 255, 255, 0.85)'
          },
          ticks: {
            font: { size: isMobile ? 10 : 11 },
            color: '#fde68a',
            callback: (val) => `${val}°`
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        yHumidity: {
          type: 'linear',
          position: 'right',
          min: 0,
          max: 100,
          title: {
            display: !isMobile,
            text: 'Độ ẩm (%)',
            color: 'rgba(255, 255, 255, 0.85)'
          },
          ticks: {
            font: { size: isMobile ? 10 : 11 },
            color: '#bfdbfe',
            stepSize: 25,
            callback: (val) => `${val}%`
          },
          grid: {
            drawOnChartArea: false
          }
        }
      }
    }
  });
}
