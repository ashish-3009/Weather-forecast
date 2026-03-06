# Ultimate Weather Dashboard

## Overview
The **Ultimate Weather Dashboard** is a feature-rich, dynamic, and beautifully designed web application that provides real-time, comprehensive weather data for any location. Built using modern web technologies, it features a stunning Glassmorphism UI, interactive charts, live radar maps, and precise astronomical data.

## Key Features

### 🌟 Advanced UI & Design
- **Interactive Glassmorphism Themes:** Choose between Classic Glass, Obsidian Dark, and Frosted Frost.
- **Dynamic Backgrounds & Animations:** Animated background glows, interactive weather canvases (rain, snow effects), and falling leaves.
- **Responsive Layout:** Optimized for both desktop and mobile viewing with a smooth user experience.

### 🌤️ Comprehensive Weather Metrics
- **Current Conditions:** Real-time temperature, weather condition icon, and text description.
- **In-Depth Metrics Grid:** Humidity, Wind Speed & Direction (with a dynamic compass), Feels Like temperature, Air Pressure, Air Quality Index (AQI), UV Index, Visibility, and Dew Point.
- **Smart AI Assistant:** Contextual suggestions and recommendations based on current weather analysis.

### 🔮 Forecasting
- **Hourly Forecast:** A sleek sliding carousel showing today's expected weather hour by hour.
- **7-Day Daily Forecast:** A grid displaying the upcoming week's weather trends.

### 🌍 Location Management
- **Smart Search & Autocomplete:** Effortlessly search for cities worldwide.
- **Geolocation Support:** Use your device's GPS to find local weather instantly.
- **Favorites & History:** Save your favorite locations and quickly access recent searches.

### 🔭 Advanced Astronomical Data (Powered by SunCalc)
- **Sunrise & Sunset:** Visual sun arc tracking, live countdowns, and exact times.
- **Moon Phases:** Accurately calculates dynamic, localized moon phase, illumination percentage, next full moon date, and moonrise times using the SunCalc library based on precise latitude, longitude, and timezone data.

### 📊 Data Visualization & Maps
- **Historical Comparison Chart:** Interactive Chart.js graph comparing today's temperature trends against yesterday's.
- **Live Weather Radar:** Leaflet.js powered interactive map with togglable layers for Base Map, Temperature, and Terrain.

## Technologies Used
- **Frontend Core:** HTML5, CSS3 (Vanilla), JavaScript (ES6+)
- **Icons & Typography:** Google Fonts (Outfit) and Material Symbols Rounded
- **Charting Library:** [Chart.js](https://www.chartjs.org/)
- **Interactive Maps:** [Leaflet.js](https://leafletjs.com/)
- **Astronomical Math:** [SunCalc](https://github.com/mourner/suncalc)

## Setup & Installation

1. **Clone the repository** (or download the source files):
   ```bash
   git clone <repository-url>
   ```
2. **Open the project directory**:
   ```bash
   cd weather
   ```
3. **Run the Application**:
   Since the project uses standard HTML, CSS, and JS, you can simply open the `index.html` file in your preferred web browser. No complex build step is needed.
   Alternatively, you can run a local server (e.g., using VS Code Live Server or Python):
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000` in your browser.

## Customization & Themes
You can change the dashboard theme via the settings gear icon in the top right corner. The settings modal allows you to seamlessly switch between the light, dark, and glass themes.

## APIs Used
*(Note: Please ensure your JavaScript file has the appropriate API keys configured if utilizing external weather APIs like OpenWeatherMap, WeatherAPI, etc., to fetch the live forecasting data).*

## Contributing
Feel free to fork this project, submit issues and pull requests, or use it as a starting point for your own weather application!
