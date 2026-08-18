const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const THEME_KEY = "aerocastTheme";

const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");
const quickSearches = document.querySelector(".quick-searches");

const dashboard = document.querySelector("#dashboard");
const loading = document.querySelector("#loading");
const errorBox = document.querySelector("#errorBox");
const toast = document.querySelector("#toast");

const cityName = document.querySelector("#cityName");
const locationMeta = document.querySelector("#locationMeta");
const weatherIcon = document.querySelector("#weatherIcon");
const temperature = document.querySelector("#temperature");
const feelsLike = document.querySelector("#feelsLike");
const humidity = document.querySelector("#humidity");
const wind = document.querySelector("#wind");
const pressure = document.querySelector("#pressure");
const rain = document.querySelector("#rain");
const visibility = document.querySelector("#visibility");
const weatherDescription = document.querySelector("#weatherDescription");
const humidityBar = document.querySelector("#humidityBar");
const windBar = document.querySelector("#windBar");
const forecast = document.querySelector("#forecast");
const updatedAt = document.querySelector("#updatedAt");
const themeToggle = document.querySelector("#themeToggle");

const weatherCodes = {
    0: ["Clear sky", "☀"],
    1: ["Mainly clear", "🌤"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁"],
    45: ["Fog", "🌫"],
    48: ["Depositing rime fog", "🌫"],
    51: ["Light drizzle", "🌦"],
    53: ["Moderate drizzle", "🌦"],
    55: ["Dense drizzle", "🌧"],
    56: ["Light freezing drizzle", "🌧"],
    57: ["Dense freezing drizzle", "🌧"],
    61: ["Slight rain", "🌦"],
    63: ["Moderate rain", "🌧"],
    65: ["Heavy rain", "🌧"],
    66: ["Light freezing rain", "🌧"],
    67: ["Heavy freezing rain", "🌧"],
    71: ["Slight snow", "🌨"],
    73: ["Moderate snow", "🌨"],
    75: ["Heavy snow", "❄"],
    77: ["Snow grains", "❄"],
    80: ["Slight rain showers", "🌦"],
    81: ["Moderate rain showers", "🌧"],
    82: ["Violent rain showers", "⛈"],
    85: ["Slight snow showers", "🌨"],
    86: ["Heavy snow showers", "❄"],
    95: ["Thunderstorm", "⛈"],
    96: ["Thunderstorm with hail", "⛈"],
    99: ["Thunderstorm with heavy hail", "⛈"]
};

function weatherInfo(code) {
    return weatherCodes[code] || ["Unknown conditions", "◌"];
}

async function fetchJSON(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}.`);
    }

    return response.json();
}

async function searchCity(city) {
    const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const data = await fetchJSON(url);

    if (!data.results || data.results.length === 0) {
        throw new Error(`We couldn't find "${city}". Try another city name.`);
    }

    return data.results[0];
}

async function fetchWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude,
        longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,precipitation,visibility",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
        timezone: "auto",
        forecast_days: "5"
    });

    return fetchJSON(`${WEATHER_URL}?${params}`);
}

async function loadWeather(city) {
    setLoading(true);
    hideError();

    try {
        const location = await searchCity(city);
        const weather = await fetchWeather(location.latitude, location.longitude);

        renderWeather(location, weather);

        showToast(`Live weather loaded for ${location.name}.`);
    } catch (error) {
        console.error(error);
        showError(
            error.message.includes("Failed to fetch")
                ? "Network error. Check your internet connection and try again."
                : error.message
        );
    } finally {
        setLoading(false);
    }
}

function renderWeather(location, data) {
    const current = data.current;
    const info = weatherInfo(current.weather_code);

    cityName.textContent = location.name;

    const region = [location.admin1, location.country]
        .filter(Boolean)
        .join(", ");

    locationMeta.textContent = region || "Location found";

    weatherIcon.textContent = info[1];
    temperature.textContent = Math.round(current.temperature_2m);
    feelsLike.textContent = `${Math.round(current.apparent_temperature)}°`;
    humidity.textContent = Math.round(current.relative_humidity_2m);
    wind.textContent = Math.round(current.wind_speed_10m);
    pressure.textContent = Math.round(current.surface_pressure);
    rain.textContent = Number(current.precipitation || 0).toFixed(1);
    visibility.textContent = `${(current.visibility / 1000).toFixed(1)} km`;
    weatherDescription.textContent = info[0];

    humidityBar.style.width = `${Math.min(current.relative_humidity_2m, 100)}%`;
    windBar.style.width = `${Math.min((current.wind_speed_10m / 60) * 100, 100)}%`;

    renderRain(current.precipitation);
    renderForecast(data.daily);

    const now = new Date();
    updatedAt.textContent = `Updated ${now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    })}`;

    dashboard.classList.add("loaded");
}

function renderRain(value) {
    const amount = Number(value || 0);
    const dots = document.querySelectorAll(".rain-dots i");

    dots.forEach((dot, index) => {
        dot.classList.toggle("active", amount > index * 0.5);
    });
}

function renderForecast(daily) {
    forecast.innerHTML = daily.time.map((date, index) => {
        const info = weatherInfo(daily.weather_code[index]);

        const day = new Date(`${date}T12:00:00`).toLocaleDateString([], {
            weekday: "short"
        });

        return `
            <article class="forecast-day">
                <span class="day">${escapeHTML(day.toUpperCase())}</span>
                <span class="f-icon">${info[1]}</span>
                <strong>${Math.round(daily.temperature_2m_max[index])}°</strong>
                <small> / ${Math.round(daily.temperature_2m_min[index])}°</small>
            </article>
        `;
    }).join("");
}

function setLoading(isLoading) {
    loading.classList.toggle("show", isLoading);
    searchBtn.disabled = isLoading;
    searchBtn.querySelector("span").textContent = isLoading ? "Loading..." : "Explore";
}

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.add("show");
    dashboard.classList.remove("loaded");
}

function hideError() {
    errorBox.textContent = "";
    errorBox.classList.remove("show");
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}

// Search event
searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        cityInput.focus();
        return;
    }

    loadWeather(city);
});

// Quick city buttons
quickSearches.addEventListener("click", event => {
    const button = event.target.closest("[data-city]");

    if (!button) return;

    const city = button.dataset.city;
    cityInput.value = city;
    loadWeather(city);
});

// Theme
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "☀" : "☾";
    localStorage.setItem(THEME_KEY, theme);
}

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
});

applyTheme(localStorage.getItem(THEME_KEY) || "dark");

// Initial live data
loadWeather("New Delhi");
