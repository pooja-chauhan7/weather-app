
/* ==========================================
   SKYCAST - WEATHER DASHBOARD
   COMPLETE JAVASCRIPT
========================================== */

/* ==========================================
   1. SELECT HTML ELEMENTS
========================================== */

const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-btn");
const locationButton = document.querySelector("#location-btn");

const cityName = document.querySelector("#city-name");
const currentDate = document.querySelector("#current-date");

const temperature = document.querySelector("#temperature");
const weatherIcon = document.querySelector("#weather-icon");
const weatherStatus = document.querySelector("#weather-status");

const weatherDescription = document.querySelector("#weather-description");

const feelsLike = document.querySelector("#feels-like");
const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#wind-speed");

const sunrise = document.querySelector("#sunrise");
const sunset = document.querySelector("#sunset");

const hourlyContainer = document.querySelector("#hourly-container");
const weeklyContainer = document.querySelector("#weekly-container");

const searchHint = document.querySelector(".search-hint");

/* ==========================================
   2. API URLS
========================================== */

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

/* ==========================================
   3. WEATHER CODE INFORMATION
========================================== */

const weatherCodes = {

    0: {
        description: "Clear Sky",
        icon: "fa-sun",
        color: "#ffc857"
    },

    1: {
        description: "Mainly Clear",
        icon: "fa-cloud-sun",
        color: "#ffc857"
    },

    2: {
        description: "Partly Cloudy",
        icon: "fa-cloud-sun",
        color: "#ffc857"
    },

    3: {
        description: "Overcast",
        icon: "fa-cloud",
        color: "#aebbd0"
    },

    45: {
        description: "Foggy",
        icon: "fa-smog",
        color: "#aebbd0"
    },

    48: {
        description: "Depositing Rime Fog",
        icon: "fa-smog",
        color: "#aebbd0"
    },

    51: {
        description: "Light Drizzle",
        icon: "fa-cloud-rain",
        color: "#65c7e8"
    },

    53: {
        description: "Moderate Drizzle",
        icon: "fa-cloud-rain",
        color: "#65c7e8"
    },

    55: {
        description: "Dense Drizzle",
        icon: "fa-cloud-showers-heavy",
        color: "#65c7e8"
    },

    61: {
        description: "Slight Rain",
        icon: "fa-cloud-rain",
        color: "#65c7e8"
    },

    63: {
        description: "Moderate Rain",
        icon: "fa-cloud-rain",
        color: "#65c7e8"
    },

    65: {
        description: "Heavy Rain",
        icon: "fa-cloud-showers-heavy",
        color: "#65c7e8"
    },

    71: {
        description: "Slight Snow",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    73: {
        description: "Moderate Snow",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    75: {
        description: "Heavy Snow",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    77: {
        description: "Snow Grains",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    80: {
        description: "Rain Showers",
        icon: "fa-cloud-showers-heavy",
        color: "#65c7e8"
    },

    81: {
        description: "Moderate Showers",
        icon: "fa-cloud-showers-heavy",
        color: "#65c7e8"
    },

    82: {
        description: "Heavy Showers",
        icon: "fa-cloud-showers-heavy",
        color: "#65c7e8"
    },

    85: {
        description: "Snow Showers",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    86: {
        description: "Heavy Snow Showers",
        icon: "fa-snowflake",
        color: "#a6dfff"
    },

    95: {
        description: "Thunderstorm",
        icon: "fa-cloud-bolt",
        color: "#a99bff"
    },

    96: {
        description: "Thunderstorm with Hail",
        icon: "fa-cloud-bolt",
        color: "#a99bff"
    },

    99: {
        description: "Heavy Thunderstorm",
        icon: "fa-cloud-bolt",
        color: "#a99bff"
    }

};

/* ==========================================
   4. GET WEATHER INFORMATION
========================================== */

function getWeatherInfo(code) {

    return weatherCodes[code] || {

        description: "Unknown Weather",

        icon: "fa-cloud",

        color: "#aebbd0"

    };

}

/* ==========================================
   5. FORMAT DATE AND TIME
========================================== */

function formatTime(dateTime) {

    const date = new Date(dateTime);

    return date.toLocaleTimeString("en-US", {

        hour: "2-digit",

        minute: "2-digit",

        hour12: true

    });

}

function formatDay(dateString) {

    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("en-US", {

        weekday: "short"

    });

}

/* ==========================================
   6. SEARCH CITY
========================================== */

async function searchCity(city) {

    try {

        searchHint.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Searching city...';

        const url =
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error("Unable to search city.");

        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {

            throw new Error("City not found. Try another city.");

        }

        const location = data.results[0];

        const displayName = [

            location.name,

            location.admin1,

            location.country

        ].filter(Boolean).join(", ");

        await getWeather(

            location.latitude,

            location.longitude,

            displayName

        );

    }

    catch (error) {

        searchHint.innerHTML =
            `<i class="fa-solid fa-circle-exclamation"></i> ${error.message}`;

    }

}

/* ==========================================
   7. FETCH WEATHER API
========================================== */

async function getWeather(latitude, longitude, locationName) {

    try {

        cityName.textContent = "Loading...";

        searchHint.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Fetching weather data...';

        const url =
            `${WEATHER_API}?latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
            `&hourly=temperature_2m,precipitation_probability,weather_code` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max` +
            `&timezone=auto&forecast_days=7`;

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error("Weather data could not be loaded.");

        }

        const data = await response.json();

        if (!data.current || !data.daily || !data.hourly) {

            throw new Error("Weather information is unavailable.");

        }

        displayCurrentWeather(data, locationName);

        displayHourlyWeather(data);

        displayWeeklyWeather(data);

        searchHint.innerHTML =
            '<i class="fa-solid fa-circle-check"></i> Weather updated successfully!';

    }

    catch (error) {

        searchHint.innerHTML =
            `<i class="fa-solid fa-circle-exclamation"></i> ${error.message}`;

        cityName.textContent = "Weather unavailable";

    }

}

/* ==========================================
   8. DISPLAY CURRENT WEATHER
========================================== */

function displayCurrentWeather(data, locationName) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent = locationName;

    const localDate = new Date(current.time);

    currentDate.textContent =
        localDate.toLocaleDateString("en-US", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });

    // Temperature

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°`;

    // Weather icon

    weatherIcon.innerHTML =
        `<i class="fa-solid ${weather.icon}"></i>`;

    weatherIcon.style.color = weather.color;

    // Weather status

    weatherStatus.innerHTML =
        `<i class="fa-solid ${weather.icon}"></i>
         <span>${weather.description}</span>`;

    // Weather description

    weatherDescription.textContent =
        `The current weather is ${weather.description.toLowerCase()}.`;

    // Weather details

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    // Sunrise and sunset

    sunrise.textContent =
        formatTime(data.daily.sunrise[0]);

    sunset.textContent =
        formatTime(data.daily.sunset[0]);

}

/* ==========================================
   9. DISPLAY HOURLY FORECAST
========================================== */

function displayHourlyWeather(data) {

    hourlyContainer.innerHTML = "";

    const hourly = data.hourly;

    const currentTime = new Date(data.current.time);

    // Find the current hour in the forecast

    let startIndex = hourly.time.findIndex(time => {

        return new Date(time) >= currentTime;

    });

    if (startIndex === -1) {

        startIndex = 0;

    }

    // Display next 24 hours

    const nextHours = hourly.time.slice(
        startIndex,
        startIndex + 24
    );

    nextHours.forEach((time, index) => {

        const actualIndex = startIndex + index;

        const temp = hourly.temperature_2m[actualIndex];

        const code = hourly.weather_code[actualIndex];

        const rain = hourly.precipitation_probability[actualIndex];

        const weather = getWeatherInfo(code);

        const formattedHour =
            formatTime(time);

        const card = document.createElement("div");

        card.className = "hourly-card";

        card.innerHTML = `

            <p class="hour">${index === 0 ? "Now" : formattedHour}</p>

            <i class="fa-solid ${weather.icon}"
               style="color: ${weather.color}"></i>

            <h4>${Math.round(temp)}°</h4>

            <p class="hour">${rain ?? 0}% rain</p>

        `;

        hourlyContainer.appendChild(card);

    });

}

/* ==========================================
   10. DISPLAY WEEKLY FORECAST
========================================== */

function displayWeeklyWeather(data) {

    weeklyContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const dayName = index === 0
            ? "Today"
            : formatDay(date);

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const rainChance =
            daily.precipitation_probability_max[index] ?? 0;

        const card = document.createElement("div");

        card.className = "weekly-card";

        card.innerHTML = `

            <div class="weekly-day">
                ${dayName}
            </div>

            <div class="weekly-weather">

                <i class="fa-solid ${weather.icon}"
                   style="color: ${weather.color}"></i>

                <span>${weather.description}</span>

            </div>

            <div class="weekly-rain">
                <i class="fa-solid fa-droplet"></i>
                ${rainChance}%
            </div>

            <div class="weekly-temperature">

                <span>${maxTemp}°</span>

                <span class="low">${minTemp}°</span>

            </div>

        `;

        weeklyContainer.appendChild(card);

    });

}

/* ==========================================
   11. SEARCH BUTTON EVENT
========================================== */

searchButton.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (!city) {

        searchHint.innerHTML =
            '<i class="fa-solid fa-circle-exclamation"></i> Please enter a city name.';

        cityInput.focus();

        return;

    }

    searchCity(city);

});

/* ==========================================
   12. ENTER KEY SEARCH
========================================== */

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchButton.click();

    }

});

/* ==========================================
   13. GET MY CURRENT LOCATION
========================================== */

locationButton.addEventListener("click", () => {

    if (!navigator.geolocation) {

        searchHint.textContent =
            "Your browser does not support location services.";

        return;

    }

    searchHint.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Detecting your location...';

    navigator.geolocation.getCurrentPosition(

        (position) => {

            const latitude = position.coords.latitude;

            const longitude = position.coords.longitude;

            cityInput.value = "";

            getWeather(

                latitude,

                longitude,

                "Your Current Location"

            );

        },

        (error) => {

            let message = "Unable to access your location.";

            if (error.code === error.PERMISSION_DENIED) {

                message = "Location permission denied. Please allow location access.";

            }

            else if (error.code === error.POSITION_UNAVAILABLE) {

                message = "Your location is currently unavailable.";

            }

            else if (error.code === error.TIMEOUT) {

                message = "Location request timed out. Try again.";

            }

            searchHint.innerHTML =
                `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;

        },

        {

            enableHighAccuracy: true,

            timeout: 10000,

            maximumAge: 300000

        }

    );

});

/* ==========================================
   14. LOAD DEFAULT CITY
========================================== */

searchCity("New Delhi");