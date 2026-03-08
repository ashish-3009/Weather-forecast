# ⛅ Ultimate Weather Dashboard

<div align="center">

![Weather Dashboard](https://img.shields.io/badge/Weather-Dashboard-3b82f6?style=for-the-badge&logo=cloudfoundry&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)

**A stunning, feature-rich weather application with real-time forecasts, interactive timeline playback, city comparison, smart weather insights, and a beautiful glassmorphism UI.**

### 🌐 [Live Demo →](https://weather-forecast-two-chi.vercel.app/)

<!-- 👆 REPLACE the URL above with your actual deployed website link -->

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Click_Here-00b894?style=for-the-badge&logoColor=white)](https://weather-forecast-two-chi.vercel.app/)

[Features](#-key-features) · [Setup](#-setup--installation) · [Screenshots](#-screenshots)

</div>

---

## 🚀 Key Features

### 🎨 Premium Glassmorphism UI
- **Three Beautiful Themes:** Classic Glass, Obsidian Dark, and Frosted Frost
- **Dynamic Animated Backgrounds:** Weather-responsive glowing orbs, canvas rain/snow particles, and wind-blown leaves
- **Smooth Micro-Animations:** Staggered entrance animations, hover effects, gradient temperature text, floating weather icons
- **Loading Skeletons:** Shimmer placeholder animations during data fetches for a polished UX

### 🌡️ Comprehensive Real-Time Weather
- Temperature, Feels Like, Humidity, Wind Speed & Direction (with animated compass)
- Air Pressure, Air Quality Index (AQI), UV Index, Visibility, Dew Point
- Dynamic weather-based accent colors that adapt to current conditions
- Live clock synchronized to the searched location

### 🎬 Weather Timeline Playback *(Interactive)*
- **Drag a slider** to see how weather changes through the next 24 hours
- Temperature, icon, condition, wind, and precipitation update in real-time
- **Auto-play button** — watch the weather animate through the day automatically
- Time badge shows the exact hour being previewed

### 🏙️ City Comparison
- **Compare two cities side-by-side** in a beautiful modal
- Autocomplete city search for both inputs
- Detailed comparison table: Temperature, Feels Like, Humidity, Wind, AQI, Condition
- **Interactive Chart.js graph** comparing hourly temperature curves (blue vs orange)

### 🧠 Smart Weather Insights
- **Automatic intelligent alerts** generated from real weather data:
  - 🔥 Heatwave warnings (current & tomorrow)
  - ☔ Rain probability alerts (next 6 hours)
  - 🥶 Freezing condition warnings
  - 💦 Muggy weather alerts (humidity > 80%)
  - 💨 Strong wind advisories
  - 😷 Poor air quality warnings
  - 🌙 Stargazing night detection
  - ☀️ Perfect weather notifications
  - 🕶️ UV exposure warnings

### 🔮 Advanced Forecasting
- **Hourly Forecast:** Scrollable carousel with precipitation probability badges
- **7-Day Forecast:** Grid with visual temperature range bars (global gradient scale)
- **Historical Comparison:** Today vs Yesterday temperature graph (Chart.js)

### 🌍 Maps & Astronomy
- **Live Weather Radar:** Leaflet.js interactive map with toggleable layers (Base, Temperature, Terrain)
- **Sunrise & Sunset:** Visual sun arc with animated position tracking and countdown
- **Moon Phase:** SunCalc-powered precise phase, illumination %, next full moon, and moonrise time

### 🛡️ Error Handling & UX
- Descriptive error messages (offline detection, API failures)
- **Retry button** to re-attempt failed searches
- Loading skeletons in sidebar and comparison modal
- Toast notification system for all user actions

### 🎵 Ambient Sound Engine
- Web Audio API procedural sound generation
- Weather-matched sounds: Rain, Storm, Wind, Nature
- Floating toggle button with pulse animation

### ⌨️ Productivity Features
- `/` keyboard shortcut to focus search, `Esc` to dismiss
- Share weather summary to clipboard
- Favorites & Recent Searches with localStorage persistence
- °C / °F unit toggle with full UI re-render

---

## 📸 Screenshots

### Desktop View — Main Dashboard
> Smart Weather Insights with heatwave alerts, sun/moon tracking, and the interactive Weather Timeline Playback slider.

![Main Dashboard](assets/screenshots/dashboard-main.png)

### Hourly & 7-Day Forecast
> Scrollable hourly forecast carousel with temperature trends and a 7-day grid with visual temperature range bars.

![Hourly and Daily Forecast](assets/screenshots/forecast-hourly.png)

### City Comparison (Delhi vs London)
> Side-by-side comparison table with Temperature, Humidity, Wind, AQI and an interactive hourly temperature chart.

![City Comparison](assets/screenshots/city-comparison.png)

### Mobile Responsive
> Fully responsive layout that stacks beautifully on phones with all features accessible.

<p align="center">
  <img src="assets/screenshots/mobile-view.png" alt="Mobile View" width="300">
</p>

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5 / CSS3 / JS (ES6+)** | Core application structure, styling, and logic |
| **[Chart.js](https://www.chartjs.org/)** | Interactive temperature comparison graphs |
| **[Leaflet.js](https://leafletjs.com/)** | Live weather radar map with tile layers |
| **[SunCalc](https://github.com/mourner/suncalc)** | Mathematical moon phase & sunrise calculations |
| **[Open-Meteo API](https://open-meteo.com/)** | Free weather, AQI, and geocoding data |
| **Google Fonts (Outfit)** | Modern typography |
| **Material Symbols** | Beautiful rounded icon set |
| **Web Audio API** | Procedural ambient weather sounds |

---

## 📦 Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd weather
   ```

2. **Open in browser:**
   Simply open `index.html` in your browser — no build step required!
   
   Or use a local server:
   ```bash
   # Python
   python -m http.server 8000
   
   # VS Code
   # Use the "Live Server" extension
   
   # Node.js
   npx serve .
   ```

3. **Visit** `http://localhost:8000` and search for any city!

> **Note:** No API keys are required. The app uses the free Open-Meteo API.

---

## 📁 Project Structure

```
weather/
├── index.html          # Main HTML with all UI sections
├── style.css           # Complete CSS (themes, animations, responsive)
├── script.js           # Modular JavaScript (all features)
├── README.md           # This file
└── assets/
    ├── weather/        # SVG weather icons (clear, rain, snow, etc.)
    ├── message/        # UI state images (search, not-found)
    ├── bg.jpg          # Background texture
    └── back.jpg        # Alternate background
```

---

## 🎨 Customization

### Themes
Click the **⚙️ Settings** gear icon → Choose between:
- **Classic Glass** — Frosted glass with blue accents
- **Obsidian Dark** — Pure black with purple accents
- **Frosted Frost** — Light theme with clean aesthetics

### Units
Toggle between **°C** and **°F** — all values (temperature, wind speed, dew point) update instantly.

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- 🐛 Report bugs
- 💡 Suggest new features
- 🔧 Submit pull requests

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">
  <p>Built with ❤️ using pure HTML, CSS & JavaScript</p>
  <p><strong>⭐ Star this repo if you found it useful!</strong></p>
</div>
