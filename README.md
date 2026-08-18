# AeroCast — Internship Task 4

## Asynchronous JavaScript & RESTful APIs

A premium, 3D-inspired real-time weather dashboard built with vanilla HTML, CSS and JavaScript.

### API used

This project uses the public Open-Meteo REST APIs:

- Geocoding API: converts a city name into latitude/longitude.
- Forecast API: returns current weather and a 5-day forecast.

No API key is required.

### Internship requirements

#### Fetch API + async/await
Implemented with:
- `fetch()`
- `async function`
- `await`
- reusable `fetchJSON()`

#### Error handling
Handles:
- failed HTTP requests
- network errors
- unknown city names
- empty search input

#### Nested JSON
The application reads nested API structures such as:
- `current.temperature_2m`
- `current.relative_humidity_2m`
- `current.wind_speed_10m`
- `current.surface_pressure`
- `daily.time`
- `daily.weather_code`
- `daily.temperature_2m_max`
- `daily.temperature_2m_min`

#### City search
Enter any supported city and the app:
1. Calls the geocoding REST API.
2. Gets latitude and longitude.
3. Calls the weather REST API.
4. Processes the JSON.
5. Dynamically updates the dashboard.

### Premium UI

- 3D weather orb
- 3D orbit rings
- animated atmospheric background
- glassmorphism
- responsive CSS Grid
- responsive mobile layout
- live API status
- animated metric bars
- 5-day forecast
- dark/light mode
- loading state
- error state
- toast notifications

### Run

Open `index.html` in a modern browser with an internet connection.

Because the application fetches live data from public APIs, the browser must have internet access.

### Files

- `index.html`
- `style.css`
- `script.js`
- `README.md`
