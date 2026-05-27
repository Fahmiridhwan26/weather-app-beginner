const weatherForm = document.querySelector('.weatherForm');
const cityInput = document.getElementById('locationInput');
const card = document.querySelector('.card');

weatherForm.addEventListener('submit', async event => {
    event.preventDefault();
    const city = cityInput.value;
    if (city) {
        const locationData = await fetchLocationData(city);
        if (locationData) {
            const weatherData = await fetchWeatherData(locationData.latitude, locationData.longitude);
            if (weatherData) {
                displayWeatherData(locationData, weatherData);
                card.style.display = 'block';
            } else {
                displayError('Could not fetch weather. Please try again.');
            }
        } else {
            displayError('City not found. Please try again.');
        }
    }
});

async function fetchLocationData(city) {
    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
        const data = await response.json();
        if (data.results && data.results.length > 0) {
            return data.results[0];
        }
    } catch (error) {
        console.error('Error fetching location data:', error);
    }
    return null;
}

async function fetchWeatherData(latitude, longitude) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`
        );
        const data = await response.json();
        if (data.daily) {
            return {
                tempMin: data.daily.temperature_2m_min[0],
                tempMax: data.daily.temperature_2m_max[0]
            };
        }
    } catch (error) {
        console.error('Error fetching weather:', error);
    }
    return null;
}

function displayWeatherData(locationData, weatherData) {
    const cityName = locationData.name;
    const timezone = locationData.timezone;
    const date = new Date().toLocaleDateString('en-GB', { timeZone: timezone });
    const tempMin = weatherData.tempMin ?? 'N/A';
    const tempMax = weatherData.tempMax ?? 'N/A';

    card.innerHTML = `
        <h2>${cityName}</h2>
        <p>Date: ${date}</p>
        <p>Temperature Range: ${tempMin}°C - ${tempMax}°C</p>
    `;
}

function displayError(message) {
    const errorDisplay = document.createElement('p');
    errorDisplay.textContent = message;
    errorDisplay.style.color = 'red';
    card.innerHTML = '';
    card.appendChild(errorDisplay);

}