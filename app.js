let weatherData = [];
let tempChart, rainChart;

async function init() {
    try {
        const response = await fetch('data/kenya_weather_data.json');
        weatherData = await response.json();
        updateUI('kenya-national');
        
        document.getElementById('region-select').addEventListener('change', (e) => {
            updateUI(e.target.value);
        });
    } catch (error) {
        console.error('Error loading weather data:', error);
        document.getElementById('summary-content').innerHTML = '<p>Error loading data. Please try again later.</p>';
    }
}

function updateUI(region) {
    // In this prototype, we'll simulate regional variations based on the national data
    // In a real app, the JSON would contain nested data for each region
    const displayData = weatherData.map(d => {
        let factor = 1.0;
        if (region === 'nairobi') factor = 0.9;
        if (region === 'mombasa') factor = 1.2;
        if (region === 'turkana') factor = 1.4;
        
        return {
            ...d,
            mean_temp: d.mean_temp * (region === 'turkana' ? 1.1 : factor),
            rainfall: d.rainfall * (region === 'turkana' ? 0.4 : factor)
        };
    });

    updateSummary(displayData, region);
    updateAlerts(region);
    renderCharts(displayData);
}

function updateSummary(data, region) {
    const avgTemp = (data.reduce((acc, curr) => acc + curr.mean_temp, 0) / data.length).toFixed(1);
    const totalRain = data.reduce((acc, curr) => acc + curr.rainfall, 0).toFixed(0);

    document.getElementById('summary-content').innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Avg Annual Temp</span>
            <span class="summary-value">${avgTemp}°C</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Total Annual Rainfall</span>
            <span class="summary-value">${totalRain}mm</span>
        </div>
    `;
}

function updateAlerts(region) {
    const alertsContent = document.getElementById('alerts-content');
    if (region === 'turkana') {
        alertsContent.innerHTML = `
            <div class="alert-item">
                <h3>Severe Drought Warning</h3>
                <p>High risk of malnutrition due to prolonged dry spell. Immediate intervention recommended.</p>
            </div>
        `;
    } else if (region === 'mombasa') {
        alertsContent.innerHTML = `
            <div class="alert-item" style="border-left-color: #1565c0;">
                <h3 style="color: #1565c0;">Heavy Rainfall Advisory</h3>
                <p>Potential for flash floods in low-lying coastal areas during peak months.</p>
            </div>
        `;
    } else {
        alertsContent.innerHTML = '<p class="no-alerts">No active alerts for this region.</p>';
    }
}

function renderCharts(data) {
    const ctxTemp = document.getElementById('tempChart').getContext('2d');
    const ctxRain = document.getElementById('rainChart').getContext('2d');

    if (tempChart) tempChart.destroy();
    if (rainChart) rainChart.destroy();

    const labels = data.map(d => d.month);

    tempChart = new Chart(ctxTemp, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Mean Temperature (°C)',
                data: data.map(d => d.mean_temp),
                borderColor: '#2e7d32',
                backgroundColor: 'rgba(46, 125, 50, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    rainChart = new Chart(ctxRain, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Rainfall (mm)',
                data: data.map(d => d.rainfall),
                backgroundColor: '#1565c0'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

window.onload = init;
