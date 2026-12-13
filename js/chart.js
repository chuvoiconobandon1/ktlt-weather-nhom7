let weatherChart = null;

export function renderChart(hourly) {
  const canvas = document.getElementById('weatherChart');
  if (weatherChart) {
    weatherChart.destroy();
  }

  weatherChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: hourly.labels,
      datasets: [
        {
          label: 'Nhiệt độ (°C)',
          data: hourly.temps,
          borderColor: 'orange',
          backgroundColor: 'orange',
          yAxisID: 'yTemp',
          tension: 0.3
        },
        {
          label: 'Độ ẩm (%)',
          data: hourly.humidity,
          borderColor: 'dodgerblue',
          backgroundColor: 'dodgerblue',
          yAxisID: 'yHumidity',
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        title: { display: true, text: 'Nhiệt độ và độ ẩm theo giờ' }
      },
      scales: {
        x: {
          title: { display: true, text: 'Giờ' }
        },
        yTemp: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'Nhiệt độ (°C)' }
        },
        yHumidity: {
          type: 'linear',
          position: 'right',
          min: 0,
          max: 100,
          title: { display: true, text: 'Độ ẩm (%)' },
          grid: { drawOnChartArea: false }
        }
      }
    }
  });
}