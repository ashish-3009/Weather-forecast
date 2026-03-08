// DOM Elements
const cityInput = document.querySelector('.city-input');
const searchWrapper = document.querySelector('.search-wrapper');
const suggestionsContainer = document.getElementById('suggestions-container');
const locationBtn = document.querySelector('.location-btn');

// States
const startMsg = document.querySelector('.start-msg');
const errorMsg = document.querySelector('.error-msg');
const weatherInfo = document.querySelector('.weather-info');
const forecastContent = document.querySelector('.forecast-content');
const forecastPlaceholder = document.querySelector('.forecast-placeholder');
const loadingOverlay = document.getElementById('loading');
const appBg = document.getElementById('app-bg');
const leavesContainer = document.getElementById('leaves-container');

// Settings Elements
const settingsModal = document.getElementById('settings-modal');
const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const themeBtns = document.querySelectorAll('.theme-btn');

// Current Data Elements
const countryTxt = document.querySelector('.country-txt');
const currentDateTxt = document.querySelector('.current-date');
const weatherIcon = document.querySelector('.main-icon');
const tempTxt = document.querySelector('.temp-txt');
const tempUnitElements = document.querySelectorAll('.temp-unit'); 
const conditionTxt = document.querySelector('.condition-txt');
const humidityTxt = document.querySelector('.humidity-txt');
const windTxt = document.querySelector('.wind-txt');
const feelsLikeTxt = document.querySelector('.feels-like-txt');
const pressureTxt = document.querySelector('.pressure-txt');

// New Detailed Metrics
const aqiTxt = document.querySelector('.aqi-txt');
const aqiIcon = document.getElementById('aqi-icon');
const uvTxt = document.querySelector('.uv-txt');
const visibilityTxt = document.querySelector('.visibility-txt');
const dewpointTxt = document.querySelector('.dewpoint-txt');
const compassArrow = document.getElementById('compass-arrow');
const windDirLabel = document.getElementById('wind-dir-label');
const clockTimeEl = document.getElementById('clock-time');

// Smart Assistant
const aiSuggestionTxt = document.getElementById('ai-suggestion-txt');
let typingInterval = null;

// Forecast Sections
const hourlyContainer = document.getElementById('hourly-container');
const dailyContainer = document.getElementById('daily-container');

// Sun & Moon Elements
const sunriseTxt = document.getElementById('sunrise-time');
const sunsetTxt = document.getElementById('sunset-time');
const sunPositionDot = document.getElementById('sun-position');
const moonPhaseIcon = document.getElementById('moon-phase-icon');
const moonPhaseName = document.getElementById('moon-phase-name');
const moonIllumination = document.getElementById('moon-illumination');
const nextFullMoonTxt = document.getElementById('next-full-moon');
const moonRiseTxt = document.getElementById('moonrise-time');

const saveFavBtn = document.getElementById('save-fav-btn');
const favIcon = document.getElementById('fav-icon');
const favoritesList = document.getElementById('favorites-list');

const unitCBtn = document.getElementById('unit-c');
const unitFBtn = document.getElementById('unit-f');

// Globals
let currentUnits = 'C'; 
let currentWeatherData = null; 
let savedFavorites = JSON.parse(localStorage.getItem('weatherFavorites')) || [];
let searchTimeout;
let myChart = null;
let leafletMap = null;

// --------------------------------------------------------
// Live Clock
// --------------------------------------------------------
function updateClock() {
    if (!clockTimeEl) return;
    const now = new Date();
    clockTimeEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
}
setInterval(updateClock, 1000);
updateClock();

// --------------------------------------------------------
// AI Typing Animation Engine
// --------------------------------------------------------
function typeText(element, text, speed = 25) {
    if (typingInterval) clearInterval(typingInterval);
    element.textContent = '';
    element.classList.add('typing-cursor');
    let i = 0;
    typingInterval = setInterval(() => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(typingInterval);
            typingInterval = null;
            setTimeout(() => element.classList.remove('typing-cursor'), 1500);
        }
    }, speed);
}

// --------------------------------------------------------
// Wind Direction Compass Logic
// --------------------------------------------------------
function updateWindCompass(degrees) {
    if (!compassArrow) return;
    compassArrow.style.transform = `rotate(${degrees}deg)`;
    const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
    const idx = Math.round(degrees / 22.5) % 16;
    if (windDirLabel) windDirLabel.textContent = dirs[idx];
}

const canvas = document.getElementById('weather-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let particlesArray = [];
let currentWeatherTypeForCanvas = 'clear';

const bgThemes = {
    clear: { c1: 'rgba(253, 184, 19, 0.15)', c2: 'rgba(255, 126, 0, 0.1)', c3: 'rgba(255, 204, 0, 0.1)' }, 
    clouds: { c1: 'rgba(189, 195, 199, 0.15)', c2: 'rgba(44, 62, 80, 0.15)', c3: 'rgba(149, 165, 166, 0.15)' }, 
    rain: { c1: 'rgba(10, 75, 150, 0.2)', c2: 'rgba(15, 32, 39, 0.2)', c3: 'rgba(32, 58, 67, 0.2)' }, 
    snow: { c1: 'rgba(224, 234, 252, 0.15)', c2: 'rgba(207, 222, 243, 0.15)', c3: 'rgba(255, 255, 255, 0.1)' }, 
    night: { c1: 'rgba(15, 20, 45, 0.5)', c2: 'rgba(5, 10, 30, 0.4)', c3: 'rgba(25, 15, 40, 0.3)' }, 
    default: { c1: 'rgba(59, 130, 246, 0.15)', c2: 'rgba(147, 51, 234, 0.15)', c3: 'rgba(16, 185, 129, 0.1)' } 
};


// --------------------------------------------------------
// Theme Settings Logic 
// --------------------------------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem('weatherTheme') || 'glass';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeBtns.forEach(btn => {
        if(btn.dataset.value === savedTheme) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}

openSettingsBtn.addEventListener('click', () => settingsModal.classList.add('active'));
closeSettingsBtn.addEventListener('click', () => settingsModal.classList.remove('active'));
settingsModal.addEventListener('click', (e) => {
    if(e.target === settingsModal) settingsModal.classList.remove('active');
});

themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        themeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const themeToSet = btn.dataset.value;
        document.documentElement.setAttribute('data-theme', themeToSet);
        localStorage.setItem('weatherTheme', themeToSet);
    });
});

// --------------------------------------------------------
// Utils
// --------------------------------------------------------
const cToF = (c) => Math.round((c * 9/5) + 32); 
const kmhToMph = (km) => Math.round(km * 0.621371);
const formatDate = (dateObj) => dateObj.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
const formatTimeAMPM = (isoString) => new Date(isoString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const formatHourOnly = (isoString) => new Date(isoString).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });

function updateBackgroundGlow(theme) {
    document.querySelector('.glow-1').style.background = theme.c1;
    document.querySelector('.glow-2').style.background = theme.c2;
    document.querySelector('.glow-3').style.background = theme.c3;
}

function showMainSection(section) {
    [startMsg, errorMsg, weatherInfo].forEach(sec => sec.classList.add('display-none'));
    [startMsg, errorMsg, weatherInfo].forEach(sec => sec.classList.remove('active'));
    section.classList.remove('display-none');
    setTimeout(() => section.classList.add('active'), 10);
}

// --------------------------------------------------------
// Mathematical Moon Tracking Algorithm
// --------------------------------------------------------
function calculateMoonPhase(dateObj, lat, lon, timezone) {
    if (typeof SunCalc === 'undefined') {
        return { name: "Full Moon", icon: "🌕", illum: `100%`, nextFull: "Loading", rise: "--" };
    }
    
    // getMoonIllumination returns fraction (0 to 1) and phase (0 to 1)
    const illum = SunCalc.getMoonIllumination(dateObj);
    const fraction = illum.fraction;
    const phase = illum.phase;
    
    // Exact visual illumination percentage
    let illumInt = Math.round(fraction * 100);
    
    // Next full moon estimation (cycle peaks at 0.5)
    let nextFullDate = new Date(dateObj.getTime());
    let daysToAdd = 0;
    if (phase < 0.5) {
        daysToAdd = (0.5 - phase) * 29.53; // waxing
    } else {
        daysToAdd = (1.5 - phase) * 29.53; // waning, wait for next cycle
    }
    nextFullDate = new Date(dateObj.getTime() + daysToAdd * 24 * 3600 * 1000);
    
    let nextFullStr = "--";
    try {
        nextFullStr = nextFullDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: timezone });
    } catch(e) {
        nextFullStr = nextFullDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    // Exact Moonrise time for the actual searched coordinates
    const moonTimes = SunCalc.getMoonTimes(dateObj, lat, lon);
    let riseTimeStr = "--";
    if (moonTimes && moonTimes.rise) {
        try {
            riseTimeStr = moonTimes.rise.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: timezone });
        } catch(e) {
            riseTimeStr = moonTimes.rise.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        }
    }

    // Determine values representing visually to the user
    let b = Math.round(phase * 8);
    if (b >= 8) b = 0; 
    let phaseObj = { name: "New Moon", icon: "🌑", illum: `${illumInt}%`, nextFull: nextFullStr, rise: riseTimeStr };
    
    switch(b) {
        case 0: phaseObj.name = "New Moon"; phaseObj.icon = "🌑"; break;
        case 1: phaseObj.name = "Waxing Crescent"; phaseObj.icon = "🌒"; break;
        case 2: phaseObj.name = "First Quarter"; phaseObj.icon = "🌓"; break;
        case 3: phaseObj.name = "Waxing Gibbous"; phaseObj.icon = "🌔"; break;
        case 4: phaseObj.name = "Full Moon"; phaseObj.icon = "🌕"; break;
        case 5: phaseObj.name = "Waning Gibbous"; phaseObj.icon = "🌖"; break;
        case 6: phaseObj.name = "Last Quarter"; phaseObj.icon = "🌗"; break;
        case 7: phaseObj.name = "Waning Crescent"; phaseObj.icon = "🌘"; break;
    }
    return phaseObj;
}

// --------------------------------------------------------
// Custom Smart AI Assistant Logic Blocks
// --------------------------------------------------------
function generateAIAdvice(weatherCode, tempC, windSpeed) {
    let msg = "";
    
    // Condition handling
    const isRaining = [51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(weatherCode);
    const isSnowing = [71,73,75,77,85,86].includes(weatherCode);
    const isClear = [0].includes(weatherCode);

    if (isRaining) msg = "Grab an umbrella! Heavy precipitation expected. ☔ ";
    else if (isSnowing) msg = "It's snowing! Wear boots and watch your step. ❄️ ";
    else if (isClear && tempC > 25) msg = "Beautiful clear skies! Perfect day for the outdoors. ☀️ ";
    else msg = "Fair conditions today. ";

    // Temperature add-on
    if (tempC < 5) msg += "It is freezing out, ensure you wear a heavy winter coat! 🧥";
    else if (tempC < 15) msg += "It's quite chilly, a light jacket or sweater is recommended. 🧣";
    else if (tempC > 30) msg += "It's scorching hot today! Stay hydrated and wear a t-shirt. 👕";

    // Wind Warning
    if (windSpeed > 30) msg += " Beware of strong winds today!";

    return msg;
}

// --------------------------------------------------------
// Leaflet.js Interactive Map logic
// --------------------------------------------------------
function drawRadarMap(lat, lon) {
    if (typeof L === 'undefined') return;
    if(!leafletMap) {
        leafletMap = L.map('map-container').setView([lat, lon], 9);
        
        // CartoDB Dark Matter Base map for sleek aesthetics
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '© OpenStreetMap © CartoDB',
            subdomains: 'abcd',
            maxZoom: 20
        }).addTo(leafletMap);
    }

    leafletMap.setView([lat, lon], 9);

    // Clear old markers
    leafletMap.eachLayer((layer) => {
        if (layer instanceof L.Marker) { leafletMap.removeLayer(layer); }
    });

    // Add glowing marker
    const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background: var(--accent); width:15px; height:15px; border-radius:50%; border:2px solid white; box-shadow: 0 0 10px var(--accent);'></div>",
        iconSize: [20, 20]
    });

    L.marker([lat, lon], {icon: customIcon}).addTo(leafletMap)
        .bindPopup("Searched Location");

    // Fix: Force map rendering updates dynamically to solve Mobile Grey-Box issues instantly upon un-hide.
    const mapContainer = document.getElementById('map-container');
    const resizeObserver = new ResizeObserver(() => {
        if(leafletMap) leafletMap.invalidateSize();
    });
    resizeObserver.observe(mapContainer);
}

// --------------------------------------------------------
// Chart.js Historical Analysis graph
// --------------------------------------------------------
function drawHistoricalChart(hourlyData) {
    if (typeof Chart === 'undefined') return;
    const ctxChart = document.getElementById('tempChart').getContext('2d');
    
    // We fetched past_days=1, so hourly array has 48 items (24 yesterday + 24 today)
    const yesterdayArr = hourlyData.temperature_2m.slice(0, 24);
    const todayArr = hourlyData.temperature_2m.slice(24, 48);
    const timeLabels = ['12 AM','3 AM','6 AM','9 AM','12 PM','3 PM','6 PM','9 PM'];
    
    // Sample every 3 hours for clean graphs (indices: 0, 3, 6, 9, 12, 15, 18, 21)
    const indices = [0, 3, 6, 9, 12, 15, 18, 21];
    
    const mappedYesterday = indices.map(i => currentUnits === 'F' ? cToF(yesterdayArr[i]) : Math.round(yesterdayArr[i]));
    const mappedToday = indices.map(i => currentUnits === 'F' ? cToF(todayArr[i]) : Math.round(todayArr[i]));

    if(myChart) { myChart.destroy(); } // wipe existing

    myChart = new Chart(ctxChart, {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [
                {
                    label: 'Today',
                    data: mappedToday,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4 // Bezier curve
                },
                {
                    label: 'Yesterday',
                    data: mappedYesterday,
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    borderDash: [5, 5],
                    borderWidth: 2,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, labels: { color: 'rgba(255,255,255,0.7)', font: { family: 'Outfit'} } }
            },
            scales: {
                x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { display: false } },
                y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}


// --------------------------------------------------------
// Visual Resource Mapping logic
// --------------------------------------------------------
function getWeatherResources(code, isDay = 1) {
    const isNight = isDay === 0;
    currentWeatherTypeForCanvas = 'clear'; 
    
    if (code === 0) return { desc: isNight ? "Clear Night" : "Clear Sky", icon: isNight ? "clear-night.svg" : "clear.svg", theme: isNight ? bgThemes.night : bgThemes.clear };
    if ([1, 2, 3].includes(code)) return { desc: isNight ? "Night Clouds" : "Clouds", icon: isNight ? "clouds-night.svg" : "clouds.svg", theme: isNight ? bgThemes.night : bgThemes.clouds };
    if ([45, 48].includes(code)) return { desc: "Foggy", icon: "atmosphere.svg", theme: bgThemes.clouds };
    if ([51, 53, 55, 56, 57].includes(code)) { currentWeatherTypeForCanvas = 'rain'; return { desc: "Drizzle", icon: "drizzle.svg", theme: bgThemes.rain }; }
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) { currentWeatherTypeForCanvas = 'rain'; return { desc: "Rainy", icon: "rain.svg", theme: bgThemes.rain }; }
    if ([71, 73, 75, 77, 85, 86].includes(code)) { currentWeatherTypeForCanvas = 'snow'; return { desc: "Snow", icon: "snow.svg", theme: bgThemes.snow }; }
    if ([95, 96, 99].includes(code)) { 
        currentWeatherTypeForCanvas = 'rain'; 
        document.getElementById('app-bg').classList.add('flash-effect');
        return { desc: "Stormy", icon: "thunderstorm.svg", theme: bgThemes.rain }; 
    }
    
    document.getElementById('app-bg').classList.remove('flash-effect'); 
    return { desc: "Clear", icon: "clear.svg", theme: bgThemes.default }; 
}

// --------------------------------------------------------
// Physics Logic (Canvas Rain/Snow)
// --------------------------------------------------------
class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1; 
        this.speedY = Math.random() * 3 + 2; 
        this.speedX = (Math.random() * 2 - 1); 
        this.type = currentWeatherTypeForCanvas; 
    }
    update() {
        let windFactor = currentWeatherData && currentWeatherData.current ? (currentWeatherData.current.wind_speed_10m / 10) : 1; 
        this.x += this.speedX + windFactor;
        
        if (this.type === 'rain') { this.y += this.speedY * 3; } 
        else { this.y += this.speedY; this.x += Math.sin(this.y * 0.05) * 1; }

        if (this.y > canvas.height) { this.y = -10; this.x = Math.random() * canvas.width; }
    }
    draw() {
        ctx.beginPath();
        if (this.type === 'rain') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.fillRect(this.x, this.y, this.size / 2, this.size * 5);
        } else if (this.type === 'snow') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
function initCanvasPhysics() {
    particlesArray = [];
    if (!canvas) return;
    for (let i = 0; i < 150; i++) { particlesArray.push(new Particle()); }
}
function animatePhysics() {
    if (!canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    if (currentWeatherTypeForCanvas === 'rain' || currentWeatherTypeForCanvas === 'snow') {
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].type = currentWeatherTypeForCanvas; 
            particlesArray[i].update();
            particlesArray[i].draw();
        }
    }
    requestAnimationFrame(animatePhysics);
}

// --------------------------------------------------------
// Base Sun Arc & Favorite Render Logic 
// --------------------------------------------------------
function processSunArc(sunriseIso, sunsetIso, timezone) {
    if(!sunriseIso || !sunsetIso) return;
    
    sunriseTxt.textContent = formatTimeAMPM(sunriseIso);
    sunsetTxt.textContent = formatTimeAMPM(sunsetIso);

    // Compute 'now' in exactly the same timezone context as sunriseIso/sunsetIso
    let nowStr = new Date().toLocaleString("en-US", {timeZone: timezone || 'UTC', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'});
    const now = new Date(nowStr);
    const riseDate = new Date(sunriseIso);
    const setDate = new Date(sunsetIso);
    
    const totalDayTimeMs = setDate - riseDate;
    const timePassedMs = now - riseDate;
    
    let progressPercent = timePassedMs / totalDayTimeMs;
    if(progressPercent < 0) progressPercent = 0; 
    if(progressPercent > 1) progressPercent = 1; 
    
    // Pi (left edge, sunrise) to 0 (right edge, sunset)
    const angle = Math.PI - (progressPercent * Math.PI);
    sunPositionDot.style.setProperty('--sun-x', Math.cos(angle));
    sunPositionDot.style.setProperty('--sun-y', Math.sin(angle));
}

// --------------------------------------------------------
// Dynamic Leaves Animation Engine (Physics-based DOM)
// --------------------------------------------------------
function updateLeavesAnimation(windSpeed) {
    if (!leavesContainer) return;
    leavesContainer.innerHTML = ''; // Clear previous
    let leafCount = 0;
    
    // Scale amount of leaves based on wind
    if (windSpeed > 10) leafCount = 5;
    if (windSpeed > 20) leafCount = 15;
    if (windSpeed > 35) leafCount = 30;
    if (windSpeed > 50) leafCount = 50;
    
    for (let i = 0; i < leafCount; i++) {
        const leaf = document.createElement('div');
        leaf.className = 'leaf';
        // Randomize physics properties using CSS vars
        leaf.style.setProperty('--x', `${Math.random() * 100}vw`);
        leaf.style.setProperty('--y', `${Math.random() * 100}vh`);
        leaf.style.setProperty('--size', `${Math.random() * 20 + 10}px`);
        // Faster animation duration if it's windier
        const duration = (Math.random() * 2 + 2) * (30 / Math.max(windSpeed, 10)); 
        leaf.style.setProperty('--duration', `${duration}s`);
        leaf.style.setProperty('--delay', `${Math.random() * 5}s`);
        leaf.style.setProperty('--angle', `${Math.random() * 360}deg`);
        
        leavesContainer.appendChild(leaf);
    }
}

function initFavorites() { renderFavorites(); }

saveFavBtn.addEventListener('click', () => {
    if(!currentWeatherData) return;
    const locName = currentWeatherData.name;
    const lat = currentWeatherData.lat;
    const lon = currentWeatherData.lon;
    
    const existingIndex = savedFavorites.findIndex(f => f.name === locName);
    if(existingIndex !== -1) {
        savedFavorites.splice(existingIndex, 1);
        saveFavBtn.classList.remove('saved');
        favIcon.textContent = 'star_border';
    } else {
        savedFavorites.push({name: locName, lat, lon});
        saveFavBtn.classList.add('saved');
        favIcon.textContent = 'star';
    }
    
    localStorage.setItem('weatherFavorites', JSON.stringify(savedFavorites));
    renderFavorites();
});

function renderFavorites() {
    favoritesList.innerHTML = '';
    savedFavorites.forEach((fav, index) => {
        const pill = document.createElement('div');
        pill.className = 'fav-pill';
        pill.innerHTML = `<span class="material-symbols-rounded" style="font-size: 16px; color:#f1c40f;">star</span>${fav.name}<span class="material-symbols-rounded remove-fav" data-idx="${index}">close</span>`;
        
        pill.addEventListener('click', (e) => {
            if(e.target.classList.contains('remove-fav')) {
                e.stopPropagation();
                savedFavorites.splice(index, 1);
                localStorage.setItem('weatherFavorites', JSON.stringify(savedFavorites));
                renderFavorites();
                if(currentWeatherData && currentWeatherData.name === fav.name){
                    saveFavBtn.classList.remove('saved');
                    favIcon.textContent = 'star_border';
                }
            } else { getWeatherData(fav.lat, fav.lon, fav.name); }
        });
        favoritesList.appendChild(pill);
    });
}

function checkCurrentIsFavorite(locName) {
    const isFav = savedFavorites.some(f => f.name === locName);
    if(isFav) { saveFavBtn.classList.add('saved'); favIcon.textContent = 'star'; } 
    else { saveFavBtn.classList.remove('saved'); favIcon.textContent = 'star_border'; }
}

// --------------------------------------------------------
// Deep Re-Render Pipeline for Local Caching (C/F Flipping)
// --------------------------------------------------------
unitFBtn.addEventListener('click', () => {
    if(currentUnits === 'F') return;
    currentUnits = 'F'; unitFBtn.classList.add('active'); unitCBtn.classList.remove('active');
    reRenderUIWithCurrentData(); 
});
unitCBtn.addEventListener('click', () => {
    if(currentUnits === 'C') return;
    currentUnits = 'C'; unitCBtn.classList.add('active'); unitFBtn.classList.remove('active');
    reRenderUIWithCurrentData();
});

function reRenderUIWithCurrentData() {
    if(!currentWeatherData) return;
    
    const { current, daily, hourly } = currentWeatherData;
    const t = (val) => currentUnits === 'F' ? cToF(val) : Math.round(val);
    const speed = (val) => currentUnits === 'F' ? `${kmhToMph(val)} mph` : `${Math.round(val)} km/h`;
    
    tempTxt.textContent = t(current.temperature_2m);
    feelsLikeTxt.textContent = `${t(current.apparent_temperature)}°`;
    windTxt.textContent = speed(current.wind_speed_10m);
    
    tempUnitElements.forEach(el => el.textContent = `°${currentUnits}`);
    
    // Dew Point unit update
    if (current.dew_point_2m !== undefined) {
        dewpointTxt.textContent = currentUnits === 'F' ? `${cToF(current.dew_point_2m)}°F` : `${Math.round(current.dew_point_2m)}°C`;
    }
    
    // Hourly UI Update
    hourlyContainer.innerHTML = '';
    const currentHour = new Date().getHours();
    
    // IMPORTANT: Since past_days=1, today's data starts at index 24 of hourly array!
    let hourlyCount = 0;
    for(let i = 24 + currentHour; i < 24 + currentHour + 24; i++) {
        if(i >= hourly.time.length) break; 
        
        const timeStr = i === (24 + currentHour) ? "Now" : formatHourOnly(hourly.time[i]);
        const hRes = getWeatherResources(hourly.weather_code[i], hourly.is_day[i]);
        
        const el = document.createElement('div');
        el.className = 'hourly-item';
        const precipProb = (hourly.precipitation_probability && hourly.precipitation_probability[i] !== undefined) ? hourly.precipitation_probability[i] : null;
        const precipHtml = (precipProb !== null && precipProb > 0) ? `<span class="precip-badge">${precipProb}%</span>` : '';
        el.innerHTML = `
            <span class="hourly-time">${timeStr}</span>
            <img src="assets/weather/${hRes.icon}" alt="Icon" class="hourly-icon">
            <span class="hourly-temp">${t(hourly.temperature_2m[i])}°</span>
            ${precipHtml}
        `;
        hourlyContainer.appendChild(el);
        hourlyCount++;
    }

    // Daily UI Update
    dailyContainer.innerHTML = '';
    // Calculate global min/max for temperature range bar
    const allMins = daily.temperature_2m_min.slice(1).map(v => currentUnits === 'F' ? cToF(v) : Math.round(v));
    const allMaxs = daily.temperature_2m_max.slice(1).map(v => currentUnits === 'F' ? cToF(v) : Math.round(v));
    const weeklyMin = Math.min(...allMins);
    const weeklyMax = Math.max(...allMaxs);
    const weeklyRange = weeklyMax - weeklyMin || 1;

    for(let i = 1; i < daily.time.length; i++) { 
        const dateObj = new Date(daily.time[i]);
        const dayName = i === 1 ? "Today" : (i === 2 ? "Tomorrow" : dateObj.toLocaleDateString('en-US', { weekday: 'short' }));
        const dRes = getWeatherResources(daily.weather_code[i], 1);
        const dayMin = t(daily.temperature_2m_min[i]);
        const dayMax = t(daily.temperature_2m_max[i]);
        
        // Calculate start position and width based on weekly extremes
        const start = ((dayMin - weeklyMin) / weeklyRange) * 100;
        let range = ((dayMax - dayMin) / weeklyRange) * 100;
        
        // Ensure a minimum visual width for days with very small temp variations
        if (range < 5) range = 5;

        const el = document.createElement('div');
        el.className = 'daily-item';
        el.style.display = 'grid';
        el.style.gridTemplateColumns = '1fr auto';
        el.innerHTML = `
            <div class="daily-info">
                <span class="daily-day">${dayName}</span>
                <span class="daily-condition">${dRes.desc}</span>
            </div>
            <img src="assets/weather/${dRes.icon}" alt="Icon" class="daily-icon">
            <div class="daily-temps-wrapper" style="grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; margin-top: 10px;" title="Daily Temperature Range (Min to Max)">
                <span class="daily-min">${dayMin}°</span>
                <div class="daily-temp-bar-container" style="flex: 1; margin: 0;">
                    <div class="daily-temp-bar" style="position: relative; height: 6px; border-radius: 6px; background: rgba(128,128,128,0.2); width: 100%;">
                        <!-- The colored bar uses explicit left and width as requested -->
                        <div class="daily-temp-bar-fill" style="
                            position: absolute; top: 0; bottom: 0;
                            left: ${start}%; 
                            width: ${range}%;
                            border-radius: 6px;
                            overflow: hidden;
                        ">
                            <!-- Inner global gradient trick to keep colors physically accurate to the full week scale -->
                            <div style="
                                position: absolute; top: 0; bottom: 0;
                                left: -${(start / range) * 100}%;
                                width: ${(100 / range) * 100}%;
                                background: linear-gradient(90deg, #74b9ff, #fdcb6e, #e17055);
                            "></div>
                        </div>
                    </div>
                </div>
                <span class="daily-max" style="font-size:13px; font-weight:600;">${dayMax}°</span>
            </div>
        `;
        dailyContainer.appendChild(el);
    }
    
    // Repaint Historical Chart (Reacts to Unit conversions)
    drawHistoricalChart(hourly);
}

// --------------------------------------------------------
// Master Fetch Engine Update (Added past_days=1)
// --------------------------------------------------------
// Store last search for retry
let lastSearchParams = null;

async function getWeatherData(latitude, longitude, locationName) {
    cityInput.blur();
    loadingOverlay.classList.add('active');
    lastSearchParams = { latitude, longitude, locationName };
    
    // Show sidebar skeleton
    const sidebarSkeleton = document.getElementById('sidebar-skeleton');
    if (sidebarSkeleton) { sidebarSkeleton.classList.remove('display-none'); sidebarSkeleton.classList.add('active'); }
    [startMsg, errorMsg, weatherInfo].forEach(s => { s.classList.add('display-none'); s.classList.remove('active'); });
    
    try {
        const weatherApiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,visibility,dew_point_2m,is_day&hourly=temperature_2m,weather_code,is_day,uv_index,precipitation_probability,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7&past_days=1`;
        const aqiApiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi&timezone=auto`;

        const [weatherRes, aqiRes] = await Promise.all([ fetch(weatherApiUrl), fetch(aqiApiUrl) ]);

        if (!weatherRes.ok) throw new Error("Weather API returned an error. Please try again.");
        const data = await weatherRes.json();
        const aqiData = await aqiRes.json();
        
        currentWeatherData = {
            name: locationName, lat: latitude, lon: longitude,
            current: data.current, daily: data.daily, hourly: data.hourly,
            aqi: (aqiData.current && aqiData.current.us_aqi) ? aqiData.current.us_aqi : 0,
            timezone: data.timezone
        };

        const uiThemeRules = getWeatherResources(data.current.weather_code, data.current.is_day);
        updateBackgroundGlow(uiThemeRules.theme);
        updateDynamicAccent(data.current.temperature_2m, data.current.weather_code);
        
        countryTxt.textContent = locationName;
        currentDateTxt.textContent = formatDate(new Date());
        updateGreeting();
        weatherIcon.src = `assets/weather/${uiThemeRules.icon}`;
        conditionTxt.textContent = uiThemeRules.desc;
        
        humidityTxt.textContent = `${data.current.relative_humidity_2m}%`;
        pressureTxt.textContent = `${data.current.surface_pressure} hPa`;
        
        checkCurrentIsFavorite(locationName); 
        
        let us_aqi_value = currentWeatherData.aqi;
        aqiTxt.textContent = us_aqi_value;
        if(us_aqi_value <= 50) aqiIcon.style.color = "#a8e6cf"; 
        else if(us_aqi_value <= 100) aqiIcon.style.color = "#ffd32a"; 
        else if(us_aqi_value <= 150) aqiIcon.style.color = "#ffaf40"; 
        else if(us_aqi_value <= 200) aqiIcon.style.color = "#ff4d4d"; 
        else aqiIcon.style.color = "#c56cf0"; 
        
        const todayUV = (data.daily.uv_index_max && data.daily.uv_index_max[1]) ? data.daily.uv_index_max[1] : '1.0'; 
        uvTxt.textContent = `${todayUV}`;

        if (data.daily.sunrise && data.daily.sunset) {
            processSunArc(data.daily.sunrise[1], data.daily.sunset[1], data.timezone);
        }
        
        const dateObjLocalStr = new Date().toLocaleString('en-US', { timeZone: data.timezone });
        const localNow = new Date(dateObjLocalStr);
        const moonObj = calculateMoonPhase(localNow, latitude, longitude, data.timezone);
        moonPhaseIcon.textContent = moonObj.icon;
        moonPhaseName.textContent = moonObj.name;
        moonIllumination.textContent = `${moonObj.illum} Illumination`;
        if (nextFullMoonTxt) nextFullMoonTxt.textContent = moonObj.nextFull;
        if (moonRiseTxt) moonRiseTxt.textContent = moonObj.rise;
        
        const visKm = data.current.visibility ? Math.round(data.current.visibility / 1000) : '--';
        visibilityTxt.textContent = `${visKm} km`;
        const dewC = data.current.dew_point_2m;
        dewpointTxt.textContent = currentUnits === 'F' ? `${cToF(dewC)}°F` : `${Math.round(dewC)}°C`;

        if (data.current.wind_direction_10m !== undefined) {
            updateWindCompass(data.current.wind_direction_10m);
        }

        const aiMsg = generateAIAdvice(data.current.weather_code, data.current.temperature_2m, data.current.wind_speed_10m);
        typeText(aiSuggestionTxt, aiMsg, 20);

        updateLeavesAnimation(data.current.wind_speed_10m);
        drawRadarMap(latitude, longitude);
        reRenderUIWithCurrentData();

        // NEW: Smart Weather Insights
        if (typeof generateWeatherInsights === 'function') generateWeatherInsights();
        // NEW: Weather Timeline
        if (typeof initTimeline === 'function') initTimeline();

        setTimeout(() => {
            if (sidebarSkeleton) { sidebarSkeleton.classList.add('display-none'); sidebarSkeleton.classList.remove('active'); }
            loadingOverlay.classList.remove('active');
            showMainSection(weatherInfo);
            forecastPlaceholder.style.display = 'none';
            forecastContent.classList.remove('display-none');
            showToast(`Weather loaded for ${locationName}`, 'success');
            startSunCountdown(data.daily.sunrise, data.daily.sunset);
        }, 300);
        
    } catch (error) {
        console.error("DEBUG CATCH ERROR:", error);
        currentWeatherTypeForCanvas = 'clear'; 
        if (sidebarSkeleton) { sidebarSkeleton.classList.add('display-none'); sidebarSkeleton.classList.remove('active'); }
        loadingOverlay.classList.remove('active');
        const errorTextEl = document.getElementById('error-msg-text');
        if (errorTextEl) {
            if (!navigator.onLine) errorTextEl.textContent = 'You appear to be offline. Check your internet connection.';
            else if (error.message) errorTextEl.textContent = error.message;
            else errorTextEl.textContent = 'Location not found. Try another city.';
        }
        showMainSection(errorMsg);
        forecastContent.classList.add('display-none');
        forecastPlaceholder.style.display = 'flex';
    }
}

// --------------------------------------------------------
// Handle Input Logic Updates
// --------------------------------------------------------
cityInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (!query) { suggestionsContainer.classList.remove('active'); return; }
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => { fetchSuggestions(query); }, 400); 
});

const searchIconBtn = document.querySelector('.search-icon');

async function triggerSearch() {
    const city = cityInput.value.trim();
    if (!city) return;
    suggestionsContainer.classList.remove('active'); 
    loadingOverlay.classList.add('active');
    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();
        if (!geoData.results) throw new Error("err");
        const loc = geoData.results[0];
        const formattedName = loc.country ? `${loc.name}, ${loc.country}` : loc.name;
        await getWeatherData(loc.latitude, loc.longitude, formattedName);
    } catch(err) {
        loadingOverlay.classList.remove('active');
        showMainSection(errorMsg);
    }
}

cityInput.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
        await triggerSearch();
    }
});

// Fix: Users clicking the magnifying glass icon expecting it to search
if(searchIconBtn) {
    searchIconBtn.style.cursor = 'pointer';
    searchIconBtn.addEventListener('click', async () => {
        await triggerSearch();
    });
}

async function fetchSuggestions(query) {
    try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=5&language=en&format=json`);
        const data = await res.json();
        suggestionsContainer.innerHTML = '';
        if (!data.results) return;
        
        data.results.forEach(city => {
            const li = document.createElement('li');
            li.className = 'suggestion-item';
            li.innerHTML = `
                <span class="material-symbols-rounded">location_city</span>
                <div class="suggestion-text">
                    <p class="suggestion-title">${city.name}</p>
                    <p class="suggestion-sub">${city.admin1 ? city.admin1+', ' : ''}${city.country || ''}</p>
                </div>`;
            li.addEventListener('click', () => {
                cityInput.value = city.name;
                suggestionsContainer.classList.remove('active');
                getWeatherData(city.latitude, city.longitude, city.country ? `${city.name}, ${city.country}` : city.name);
            });
            suggestionsContainer.appendChild(li);
        });
        suggestionsContainer.classList.add('active');
    } catch (e) {}
}

locationBtn.addEventListener('click', () => {
    if ("geolocation" in navigator) {
        loadingOverlay.classList.add('active');
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude; const lon = position.coords.longitude;
            try {
                const reverseGeo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
                const revData = await reverseGeo.json();
                const locName = revData.address.city || revData.address.town || revData.address.state || "Current Location";
                await getWeatherData(lat, lon, locName);
            } catch (err) { await getWeatherData(lat, lon, "Your Location"); }
        }, () => {
            loadingOverlay.classList.remove('active');
            alert('Location access denied. Please type city manually.');
        });
    }
});

// --- Initialization ---
initTheme();
initFavorites();

if(canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}
initCanvasPhysics();
animatePhysics();

// --------------------------------------------------------
// Toast Notification System
// --------------------------------------------------------
function showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✅', info: 'ℹ️', warning: '⚠️' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// --------------------------------------------------------
// Dynamic Greeting
// --------------------------------------------------------
function updateGreeting() {
    const el = document.getElementById('greeting-text');
    if (!el) return;
    const h = new Date().getHours();
    if (h < 5) el.textContent = 'Good Night 🌙';
    else if (h < 12) el.textContent = 'Good Morning ☀️';
    else if (h < 17) el.textContent = 'Good Afternoon 🌤️';
    else if (h < 21) el.textContent = 'Good Evening 🌇';
    else el.textContent = 'Good Night 🌙';
}

// --------------------------------------------------------
// Share Weather to Clipboard
// --------------------------------------------------------
const shareBtn = document.getElementById('share-weather-btn');
if (shareBtn) {
    shareBtn.addEventListener('click', () => {
        if (!currentWeatherData) { showToast('No weather data to share', 'warning'); return; }
        const d = currentWeatherData.current;
        const t = currentUnits === 'F' ? `${cToF(d.temperature_2m)}°F` : `${Math.round(d.temperature_2m)}°C`;
        const fl = currentUnits === 'F' ? `${cToF(d.apparent_temperature)}°F` : `${Math.round(d.apparent_temperature)}°C`;
        const summary = `🌤️ Weather in ${currentWeatherData.name}\n🌡️ Temperature: ${t} (Feels Like ${fl})\n💧 Humidity: ${d.relative_humidity_2m}%\n💨 Wind: ${Math.round(d.wind_speed_10m)} km/h\n📊 Pressure: ${d.surface_pressure} hPa\n\n— Ultimate Weather Dashboard`;
        navigator.clipboard.writeText(summary).then(() => {
            showToast('Weather copied to clipboard!', 'success');
        }).catch(() => showToast('Could not copy', 'warning'));
    });
}

// --------------------------------------------------------
// Sunrise/Sunset Countdown
// --------------------------------------------------------
let sunCountdownInterval = null;
function startSunCountdown(sunriseArr, sunsetArr) {
    if (sunCountdownInterval) clearInterval(sunCountdownInterval);
    const el = document.getElementById('sun-countdown');
    if (!el || !sunriseArr || !sunsetArr) return;
    function update() {
        const now = new Date();
        const rise = new Date(sunriseArr[1]);
        const set = new Date(sunsetArr[1]);
        let diff, label;
        if (now < rise) { diff = rise - now; label = 'Sunrise in'; }
        else if (now < set) { diff = set - now; label = 'Sunset in'; }
        else { el.textContent = 'Sun has set'; return; }
        const hrs = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        el.textContent = `${label} ${hrs}h ${mins}m`;
    }
    update();
    sunCountdownInterval = setInterval(update, 60000);
}

// --------------------------------------------------------
// Weather-Based Dynamic Accent Colors
// --------------------------------------------------------
function updateDynamicAccent(tempC, code) {
    let accent;
    const isRain = [51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code);
    const isSnow = [71,73,75,77,85,86].includes(code);
    if (isSnow) accent = '#81ecec';
    else if (isRain) accent = '#74b9ff';
    else if (tempC > 35) accent = '#e17055';
    else if (tempC > 25) accent = '#fdcb6e';
    else if (tempC > 15) accent = '#55efc4';
    else if (tempC > 5) accent = '#74b9ff';
    else accent = '#a29bfe';
    document.documentElement.style.setProperty('--accent', accent);
}

// --------------------------------------------------------
// 3D Parallax Tilt Effect
// --------------------------------------------------------
const dashboardEl = document.querySelector('.dashboard-container');
if (dashboardEl && window.innerWidth > 1024) {
    dashboardEl.addEventListener('mousemove', (e) => {
        const rect = dashboardEl.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        dashboardEl.style.transform = `rotateY(${x * 3}deg) rotateX(${-y * 2}deg)`;
    });
    dashboardEl.addEventListener('mouseleave', () => {
        dashboardEl.style.transform = 'rotateY(0) rotateX(0)';
    });
}

// --------------------------------------------------------
// Keyboard Shortcuts
// --------------------------------------------------------
document.addEventListener('keydown', (e) => {
    // '/' to focus search
    if (e.key === '/' && document.activeElement !== cityInput) {
        e.preventDefault();
        cityInput.focus();
        showToast('Search activated (press Esc to close)', 'info', 2000);
    }
    // Esc to close modals / blur
    if (e.key === 'Escape') {
        cityInput.blur();
        suggestionsContainer.classList.remove('active');
        settingsModal.classList.remove('active');
    }
});

// Add keyboard hint to search bar
const kbdHint = document.createElement('span');
kbdHint.className = 'kbd-hint';
kbdHint.textContent = '/';
searchWrapper.insertBefore(kbdHint, searchWrapper.querySelector('.location-btn'));

updateGreeting();

// --------------------------------------------------------
// Recent Searches History
// --------------------------------------------------------
let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];
const recentPillsEl = document.getElementById('recent-pills');

function addToRecentSearches(name, lat, lon) {
    recentSearches = recentSearches.filter(r => r.name !== name);
    recentSearches.unshift({ name, lat, lon });
    if (recentSearches.length > 6) recentSearches.pop();
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    renderRecentSearches();
}

function renderRecentSearches() {
    if (!recentPillsEl) return;
    recentPillsEl.innerHTML = '';
    const container = document.getElementById('recent-searches');
    if (recentSearches.length === 0) { if(container) container.style.display = 'none'; return; }
    if(container) container.style.display = 'block';
    recentSearches.forEach(r => {
        const pill = document.createElement('div');
        pill.className = 'recent-pill';
        pill.textContent = r.name.split(',')[0];
        pill.addEventListener('click', () => getWeatherData(r.lat, r.lon, r.name));
        recentPillsEl.appendChild(pill);
    });
}
renderRecentSearches();

// Patch getWeatherData to save recent searches
const _origGetWeatherData = getWeatherData;
getWeatherData = async function(lat, lon, name) {
    addToRecentSearches(name, lat, lon);
    return _origGetWeatherData(lat, lon, name);
};

// --------------------------------------------------------
// Map Weather Layer Toggle
// --------------------------------------------------------
let currentMapLayer = null;
const layerUrls = {
    temperature: 'https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=9de243494c0b295cca9337e1e96b00e2',
    terrain: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
};

document.querySelectorAll('.layer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.layer-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const layer = btn.dataset.layer;
        
        if (currentMapLayer && leafletMap) {
            leafletMap.removeLayer(currentMapLayer);
            currentMapLayer = null;
        }
        
        if (layer !== 'none' && leafletMap && layerUrls[layer]) {
            const isTerrain = layer === 'terrain';
            currentMapLayer = L.tileLayer(layerUrls[layer], { 
                opacity: isTerrain ? 0.4 : 0.6, 
                maxZoom: isTerrain ? 17 : 18,
                attribution: isTerrain ? '© OpenTopoMap' : '© OpenWeatherMap'
            });
            currentMapLayer.addTo(leafletMap);
            showToast(`${btn.title} layer enabled`, 'info', 2000);
        }
    });
});

// --------------------------------------------------------
// Ambient Weather Sound Engine (Web Audio API)
// --------------------------------------------------------
let ambientCtx = null;
let ambientNodes = [];
let ambientPlaying = false;
const ambientBtn = document.getElementById('ambient-sound-btn');
const soundIcon = document.getElementById('sound-icon');

function createNoiseBuffer(ctx, seconds) {
    const sr = ctx.sampleRate;
    const buf = ctx.createBuffer(1, sr * seconds, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
}

function startAmbientSound(type) {
    stopAmbientSound();
    ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
    const noiseBuf = createNoiseBuffer(ambientCtx, 4);

    if (type === 'rain' || type === 'storm') {
        const src = ambientCtx.createBufferSource();
        src.buffer = noiseBuf; src.loop = true;
        const lp = ambientCtx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 800;
        const gain = ambientCtx.createGain();
        gain.gain.value = 0.12;
        src.connect(lp); lp.connect(gain); gain.connect(ambientCtx.destination);
        src.start(); ambientNodes.push(src, lp, gain);
    }
    if (type === 'storm') {
        const osc = ambientCtx.createOscillator();
        osc.type = 'sawtooth'; osc.frequency.value = 40;
        const gain2 = ambientCtx.createGain();
        gain2.gain.value = 0.04;
        const lfo = ambientCtx.createOscillator();
        lfo.frequency.value = 0.15;
        const lfoGain = ambientCtx.createGain();
        lfoGain.gain.value = 0.03;
        lfo.connect(lfoGain); lfoGain.connect(gain2.gain);
        osc.connect(gain2); gain2.connect(ambientCtx.destination);
        osc.start(); lfo.start(); ambientNodes.push(osc, gain2, lfo, lfoGain);
    }
    if (type === 'wind') {
        const src = ambientCtx.createBufferSource();
        src.buffer = noiseBuf; src.loop = true;
        const bp = ambientCtx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 0.5;
        const gain = ambientCtx.createGain();
        gain.gain.value = 0.08;
        src.connect(bp); bp.connect(gain); gain.connect(ambientCtx.destination);
        src.start(); ambientNodes.push(src, bp, gain);
    }
    if (type === 'nature') {
        const src = ambientCtx.createBufferSource();
        src.buffer = noiseBuf; src.loop = true;
        const bp = ambientCtx.createBiquadFilter();
        bp.type = 'highpass'; bp.frequency.value = 2000;
        const gain = ambientCtx.createGain();
        gain.gain.value = 0.03;
        src.connect(bp); bp.connect(gain); gain.connect(ambientCtx.destination);
        src.start(); ambientNodes.push(src, bp, gain);
    }
    ambientPlaying = true;
}

function stopAmbientSound() {
    ambientNodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch(e){} });
    ambientNodes = [];
    if (ambientCtx) { ambientCtx.close().catch(()=>{}); ambientCtx = null; }
    ambientPlaying = false;
}

function getAmbientType() {
    if (!currentWeatherData) return 'nature';
    const code = currentWeatherData.current.weather_code;
    if ([95,96,99].includes(code)) return 'storm';
    if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return 'rain';
    if (currentWeatherData.current.wind_speed_10m > 25) return 'wind';
    return 'nature';
}

if (ambientBtn) {
    ambientBtn.addEventListener('click', () => {
        if (ambientPlaying) {
            stopAmbientSound();
            ambientBtn.classList.remove('playing');
            soundIcon.textContent = 'volume_off';
            showToast('Ambient sounds off', 'info', 2000);
        } else {
            const type = getAmbientType();
            startAmbientSound(type);
            ambientBtn.classList.add('playing');
            soundIcon.textContent = 'volume_up';
            const labels = { rain: '🌧️ Rain', storm: '⛈️ Storm', wind: '💨 Wind', nature: '🌿 Nature' };
            showToast(`Playing ${labels[type]} sounds`, 'success', 2500);
        }
    });
}

// --------------------------------------------------------
// Error Retry Handler
// --------------------------------------------------------
const errorRetryBtn = document.getElementById('error-retry-btn');
if (errorRetryBtn) {
    errorRetryBtn.addEventListener('click', () => {
        if (lastSearchParams) {
            getWeatherData(lastSearchParams.latitude, lastSearchParams.longitude, lastSearchParams.locationName);
        } else {
            cityInput.focus();
        }
    });
}

// --------------------------------------------------------
// Smart Weather Insights Engine
// --------------------------------------------------------
function generateWeatherInsights() {
    const container = document.getElementById('insights-container');
    if (!container || !currentWeatherData) return;
    container.innerHTML = '';
    const insights = [];
    const d = currentWeatherData.current;
    const daily = currentWeatherData.daily;
    const hourly = currentWeatherData.hourly;
    const t = (v) => currentUnits === 'F' ? cToF(v) : Math.round(v);

    // Heatwave check
    if (d.temperature_2m > 38) {
        insights.push({ emoji: '🔥', title: 'Extreme Heat Warning', desc: `Temperature is ${t(d.temperature_2m)}°${currentUnits}. Stay indoors, drink water frequently.`, type: 'danger' });
    } else if (d.temperature_2m > 33) {
        insights.push({ emoji: '⚠️', title: 'Heatwave Alert', desc: `High temperature of ${t(d.temperature_2m)}°${currentUnits}. Avoid prolonged sun exposure.`, type: 'warn' });
    }

    // Tomorrow heatwave
    if (daily.temperature_2m_max && daily.temperature_2m_max[2] > 38) {
        insights.push({ emoji: '🌡️', title: 'Heat Expected Tomorrow', desc: `Tomorrow may reach ${t(daily.temperature_2m_max[2])}°${currentUnits}. Plan accordingly.`, type: 'warn' });
    }

    // Rain probability check (next 6 hours)
    if (hourly.precipitation_probability) {
        const currentHr = new Date().getHours();
        const next6 = hourly.precipitation_probability.slice(24 + currentHr, 24 + currentHr + 6);
        const maxRain = Math.max(...next6);
        if (maxRain > 60) {
            insights.push({ emoji: '☔', title: 'Rain Likely Soon', desc: `Up to ${maxRain}% chance of rain in the next 6 hours. Carry an umbrella!`, type: 'info' });
        }
    }

    // Freezing check
    if (d.temperature_2m < 0) {
        insights.push({ emoji: '🥶', title: 'Freezing Conditions', desc: `Temperature is below freezing at ${t(d.temperature_2m)}°${currentUnits}. Watch for ice.`, type: 'danger' });
    } else if (d.temperature_2m < 5) {
        insights.push({ emoji: '❄️', title: 'Very Cold', desc: `It's ${t(d.temperature_2m)}°${currentUnits}. Bundle up warmly before heading out.`, type: 'info' });
    }

    // High humidity
    if (d.relative_humidity_2m > 80) {
        insights.push({ emoji: '💦', title: 'Muggy Weather', desc: `Humidity is ${d.relative_humidity_2m}%. It may feel uncomfortable outdoors.`, type: 'warn' });
    }

    // Strong winds
    if (d.wind_speed_10m > 40) {
        insights.push({ emoji: '🌪️', title: 'Dangerous Winds', desc: `Wind speed at ${Math.round(d.wind_speed_10m)} km/h. Avoid outdoor activities.`, type: 'danger' });
    } else if (d.wind_speed_10m > 25) {
        insights.push({ emoji: '💨', title: 'Windy Conditions', desc: `Wind at ${Math.round(d.wind_speed_10m)} km/h. Secure loose objects.`, type: 'warn' });
    }

    // Poor AQI
    if (currentWeatherData.aqi > 150) {
        insights.push({ emoji: '😷', title: 'Poor Air Quality', desc: `AQI is ${currentWeatherData.aqi}. Wear a mask if going outside.`, type: 'danger' });
    } else if (currentWeatherData.aqi > 100) {
        insights.push({ emoji: '🌫️', title: 'Moderate Air Quality', desc: `AQI at ${currentWeatherData.aqi}. Sensitive groups should limit outdoor time.`, type: 'warn' });
    }

    // Clear night stargazing
    if (d.is_day === 0 && [0].includes(d.weather_code) && d.relative_humidity_2m < 60) {
        insights.push({ emoji: '🌙', title: 'Perfect Stargazing Night', desc: 'Clear skies and low humidity — ideal conditions for stargazing tonight!', type: 'good' });
    }

    // Perfect weather
    if (d.temperature_2m >= 20 && d.temperature_2m <= 28 && d.wind_speed_10m < 15 && [0, 1].includes(d.weather_code)) {
        insights.push({ emoji: '☀️', title: 'Perfect Weather', desc: 'Beautiful conditions! Great time for a walk, jog, or outdoor activities.', type: 'good' });
    }

    // UV Warning
    const uvVal = parseFloat(uvTxt.textContent);
    if (uvVal >= 8) {
        insights.push({ emoji: '🕶️', title: 'Very High UV', desc: `UV Index is ${uvVal}. Apply sunscreen and wear protective clothing.`, type: 'danger' });
    } else if (uvVal >= 6) {
        insights.push({ emoji: '☀️', title: 'High UV Index', desc: `UV at ${uvVal}. Use SPF 30+ sunscreen when outdoors.`, type: 'warn' });
    }

    // If no insights, show a positive one
    if (insights.length === 0) {
        insights.push({ emoji: '✅', title: 'All Clear', desc: 'No weather alerts right now. Enjoy your day!', type: 'good' });
    }

    insights.forEach(item => {
        const card = document.createElement('div');
        card.className = `insight-card insight-${item.type}`;
        card.innerHTML = `<span class="insight-emoji">${item.emoji}</span><div class="insight-text"><h4>${item.title}</h4><p>${item.desc}</p></div>`;
        container.appendChild(card);
    });
}

// --------------------------------------------------------
// Weather Timeline Playback
// --------------------------------------------------------
let timelineInterval = null;
let timelinePlaying = false;

function initTimeline() {
    if (!currentWeatherData || !currentWeatherData.hourly) return;
    const slider = document.getElementById('timeline-slider');
    const labelsEl = document.getElementById('timeline-labels');
    if (!slider || !labelsEl) return;

    const currentHr = new Date().getHours();
    slider.value = 0;
    slider.max = 23;

    // Generate labels
    labelsEl.innerHTML = '';
    const labelHours = [0, 3, 6, 9, 12, 15, 18, 21];
    labelHours.forEach(h => {
        const span = document.createElement('span');
        const displayHr = (currentHr + h) % 24;
        const ampm = displayHr >= 12 ? 'PM' : 'AM';
        const hr12 = displayHr % 12 || 12;
        span.textContent = h === 0 ? 'Now' : `${hr12}${ampm}`;
        labelsEl.appendChild(span);
    });

    updateTimelineDisplay(0);
    slider.removeEventListener('input', handleTimelineInput);
    slider.addEventListener('input', handleTimelineInput);
}

function handleTimelineInput(e) {
    updateTimelineDisplay(parseInt(e.target.value));
}

function updateTimelineDisplay(offset) {
    if (!currentWeatherData || !currentWeatherData.hourly) return;
    const hourly = currentWeatherData.hourly;
    const currentHr = new Date().getHours();
    const idx = 24 + currentHr + offset; // past_days=1 means today starts at 24

    if (idx >= hourly.time.length) return;

    const temp = currentUnits === 'F' ? cToF(hourly.temperature_2m[idx]) : Math.round(hourly.temperature_2m[idx]);
    const code = hourly.weather_code[idx];
    const isDay = hourly.is_day[idx];
    const res = getWeatherResources(code, isDay);
    const wind = hourly.wind_speed_10m ? Math.round(hourly.wind_speed_10m[idx]) : '--';
    const precip = (hourly.precipitation_probability && hourly.precipitation_probability[idx] !== undefined) ? hourly.precipitation_probability[idx] : '--';

    const iconEl = document.getElementById('timeline-icon');
    const tempEl = document.getElementById('timeline-temp');
    const condEl = document.getElementById('timeline-condition');
    const windEl = document.getElementById('timeline-wind');
    const precipEl = document.getElementById('timeline-precip');
    const badgeEl = document.getElementById('timeline-time-badge');

    if (iconEl) iconEl.src = `assets/weather/${res.icon}`;
    if (tempEl) tempEl.textContent = `${temp}°${currentUnits}`;
    if (condEl) condEl.textContent = res.desc;
    if (windEl) windEl.innerHTML = `<span class="material-symbols-rounded" style="font-size:14px;vertical-align:middle;">air</span> ${wind} km/h`;
    if (precipEl) precipEl.innerHTML = `<span class="material-symbols-rounded" style="font-size:14px;vertical-align:middle;">water_drop</span> ${precip}%`;

    if (badgeEl) {
        if (offset === 0) badgeEl.textContent = 'Now';
        else {
            const dispHr = (currentHr + offset) % 24;
            const ampm = dispHr >= 12 ? 'PM' : 'AM';
            const hr12 = dispHr % 12 || 12;
            badgeEl.textContent = `${hr12}:00 ${ampm}`;
        }
    }
}

// Timeline Auto-play
const timelinePlayBtn = document.getElementById('timeline-play-btn');
const timelinePlayIcon = document.getElementById('timeline-play-icon');
if (timelinePlayBtn) {
    timelinePlayBtn.addEventListener('click', () => {
        if (timelinePlaying) {
            clearInterval(timelineInterval);
            timelinePlaying = false;
            timelinePlayBtn.classList.remove('playing');
            if (timelinePlayIcon) timelinePlayIcon.textContent = 'play_arrow';
        } else {
            const slider = document.getElementById('timeline-slider');
            if (!slider) return;
            slider.value = 0;
            timelinePlaying = true;
            timelinePlayBtn.classList.add('playing');
            if (timelinePlayIcon) timelinePlayIcon.textContent = 'pause';
            timelineInterval = setInterval(() => {
                let val = parseInt(slider.value);
                if (val >= 23) {
                    clearInterval(timelineInterval);
                    timelinePlaying = false;
                    timelinePlayBtn.classList.remove('playing');
                    if (timelinePlayIcon) timelinePlayIcon.textContent = 'play_arrow';
                    return;
                }
                slider.value = val + 1;
                updateTimelineDisplay(val + 1);
            }, 800);
        }
    });
}

// --------------------------------------------------------
// City Comparison Module
// --------------------------------------------------------
const compareModal = document.getElementById('comparison-modal');
const openCompareBtn = document.getElementById('open-compare-btn');
const closeCompareBtn = document.getElementById('close-comparison-btn');
const compareGoBtn = document.getElementById('compare-go-btn');
let comparisonChart = null;
let compareDataA = null, compareDataB = null;

if (openCompareBtn) openCompareBtn.addEventListener('click', () => { if(compareModal) compareModal.classList.add('active'); });
if (closeCompareBtn) closeCompareBtn.addEventListener('click', () => { if(compareModal) compareModal.classList.remove('active'); });
if (compareModal) compareModal.addEventListener('click', (e) => { if(e.target === compareModal) compareModal.classList.remove('active'); });

// Autocomplete for comparison inputs
function setupComparisonAutocomplete(inputId, suggestionsId, dataKey) {
    const input = document.getElementById(inputId);
    const sugList = document.getElementById(suggestionsId);
    if (!input || !sugList) return;
    let timeout;
    input.addEventListener('input', () => {
        clearTimeout(timeout);
        const q = input.value.trim();
        if (!q) { sugList.classList.remove('active'); return; }
        timeout = setTimeout(async () => {
            try {
                const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=5&language=en&format=json`);
                const data = await res.json();
                sugList.innerHTML = '';
                if (!data.results) return;
                data.results.forEach(city => {
                    const li = document.createElement('li');
                    li.textContent = `${city.name}${city.country ? ', ' + city.country : ''}`;
                    li.addEventListener('click', () => {
                        input.value = li.textContent;
                        input.dataset.lat = city.latitude;
                        input.dataset.lon = city.longitude;
                        input.dataset.cityName = li.textContent;
                        sugList.classList.remove('active');
                    });
                    sugList.appendChild(li);
                });
                sugList.classList.add('active');
            } catch(e) {}
        }, 400);
    });
    document.addEventListener('click', (e) => { if (!input.contains(e.target) && !sugList.contains(e.target)) sugList.classList.remove('active'); });
}
setupComparisonAutocomplete('compare-city-a', 'compare-suggestions-a', 'A');
setupComparisonAutocomplete('compare-city-b', 'compare-suggestions-b', 'B');

async function fetchCityWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`;
    const [wRes, aRes] = await Promise.all([fetch(url), fetch(aqiUrl)]);
    const wData = await wRes.json();
    const aData = await aRes.json();
    return { weather: wData, aqi: (aData.current && aData.current.us_aqi) ? aData.current.us_aqi : '--' };
}

if (compareGoBtn) {
    compareGoBtn.addEventListener('click', async () => {
        const inputA = document.getElementById('compare-city-a');
        const inputB = document.getElementById('compare-city-b');
        if (!inputA.dataset.lat || !inputB.dataset.lat) { showToast('Please select both cities from suggestions', 'warning'); return; }

        const skeleton = document.getElementById('comparison-skeleton');
        const results = document.getElementById('comparison-results');
        if (skeleton) skeleton.classList.remove('display-none');
        if (results) results.classList.add('display-none');

        try {
            const [dataA, dataB] = await Promise.all([
                fetchCityWeather(inputA.dataset.lat, inputA.dataset.lon),
                fetchCityWeather(inputB.dataset.lat, inputB.dataset.lon)
            ]);

            if (skeleton) skeleton.classList.add('display-none');
            if (results) results.classList.remove('display-none');

            const nameA = inputA.dataset.cityName || 'City A';
            const nameB = inputB.dataset.cityName || 'City B';
            const cA = dataA.weather.current;
            const cB = dataB.weather.current;
            const t = (v) => currentUnits === 'F' ? cToF(v) : Math.round(v);
            const resA = getWeatherResources(cA.weather_code, cA.is_day);
            const resB = getWeatherResources(cB.weather_code, cB.is_day);

            // Header cards
            const header = document.getElementById('comparison-cities-header');
            if (header) {
                header.innerHTML = `
                    <div class="comparison-city-card"><img src="assets/weather/${resA.icon}" alt="${resA.desc}"><h4>${t(cA.temperature_2m)}°${currentUnits}</h4><p>${nameA}</p></div>
                    <div class="comparison-city-card"><img src="assets/weather/${resB.icon}" alt="${resB.desc}"><h4>${t(cB.temperature_2m)}°${currentUnits}</h4><p>${nameB}</p></div>`;
            }
            document.getElementById('compare-header-a').textContent = nameA.split(',')[0];
            document.getElementById('compare-header-b').textContent = nameB.split(',')[0];

            // Table rows
            const tbody = document.getElementById('comparison-tbody');
            if (tbody) {
                const rows = [
                    { label: 'Temperature', a: `${t(cA.temperature_2m)}°${currentUnits}`, b: `${t(cB.temperature_2m)}°${currentUnits}`, aVal: cA.temperature_2m, bVal: cB.temperature_2m, lower: true },
                    { label: 'Feels Like', a: `${t(cA.apparent_temperature)}°${currentUnits}`, b: `${t(cB.apparent_temperature)}°${currentUnits}` },
                    { label: 'Humidity', a: `${cA.relative_humidity_2m}%`, b: `${cB.relative_humidity_2m}%` },
                    { label: 'Wind Speed', a: `${Math.round(cA.wind_speed_10m)} km/h`, b: `${Math.round(cB.wind_speed_10m)} km/h` },
                    { label: 'AQI', a: dataA.aqi, b: dataB.aqi },
                    { label: 'Condition', a: resA.desc, b: resB.desc }
                ];
                tbody.innerHTML = rows.map(r => `<tr><td>${r.label}</td><td>${r.a}</td><td>${r.b}</td></tr>`).join('');
            }

            // Comparison Chart
            const chartCtx = document.getElementById('comparisonChart');
            if (chartCtx && typeof Chart !== 'undefined') {
                if (comparisonChart) comparisonChart.destroy();
                const hA = dataA.weather.hourly.temperature_2m.slice(0, 24);
                const hB = dataB.weather.hourly.temperature_2m.slice(0, 24);
                const labels = ['12AM','3AM','6AM','9AM','12PM','3PM','6PM','9PM'];
                const idx = [0,3,6,9,12,15,18,21];
                comparisonChart = new Chart(chartCtx.getContext('2d'), {
                    type: 'line',
                    data: {
                        labels,
                        datasets: [
                            { label: nameA.split(',')[0], data: idx.map(i => currentUnits === 'F' ? cToF(hA[i]) : Math.round(hA[i])), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 3, fill: true, tension: 0.4 },
                            { label: nameB.split(',')[0], data: idx.map(i => currentUnits === 'F' ? cToF(hB[i]) : Math.round(hB[i])), borderColor: '#f39c12', backgroundColor: 'rgba(243,156,18,0.1)', borderWidth: 3, fill: true, tension: 0.4 }
                        ]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.7)', font: { family: 'Outfit' } } } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { display: false } }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.05)' } } } }
                });
            }
            showToast('Comparison ready!', 'success');
        } catch(e) {
            if (skeleton) skeleton.classList.add('display-none');
            showToast('Could not compare cities. Try again.', 'warning');
        }
    });
}

