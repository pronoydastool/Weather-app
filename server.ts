import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import axios from 'axios';
import NodeCache from 'node-cache';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Cache for 10 minutes (600 seconds)
const weatherCache = new NodeCache({ stdTTL: 600 });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/weather', async (req, res) => {
    const { city, lat, lon } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      // Return mock data if no API key is present
      console.log('No API key found, returning mock data');
      return res.json(getMockWeatherData(city as string || 'Mock City'));
    }

    const cacheKey = city ? `city_${city}` : `coords_${lat}_${lon}`;
    const cachedData = weatherCache.get(cacheKey);

    if (cachedData) {
      console.log(`Serving from cache: ${cacheKey}`);
      return res.json(cachedData);
    }

    try {
      let weatherUrl = '';
      let forecastUrl = '';
      let aqiUrl = '';

      if (city) {
        weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
        forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
        // We need coords for AQI, so we'll fetch weather first to get coords
      } else if (lat && lon) {
        weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
      } else {
        return res.status(400).json({ error: 'City or coordinates required' });
      }

      // If city is provided, we need to fetch weather first to get coordinates for AQI
      let weatherData;
      if (city) {
         const weatherRes = await axios.get(weatherUrl);
         weatherData = weatherRes.data;
         const { lat, lon } = weatherData.coord;
         aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
      }

      const promises = [
        city ? Promise.resolve({ data: weatherData }) : axios.get(weatherUrl),
        axios.get(forecastUrl),
        axios.get(aqiUrl)
      ];

      const [weatherRes, forecastRes, aqiRes] = await Promise.all(promises);

      const data = processWeatherData(weatherRes.data, forecastRes.data, aqiRes.data);
      weatherCache.set(cacheKey, data);
      
      res.json(data);
    } catch (error: any) {
      console.error('Weather API Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to fetch weather data' });
    }
  });

  // Tile Proxy Endpoint
  app.get('/api/tiles/:layer/:z/:x/:y', async (req, res) => {
    const { layer, z, x, y } = req.params;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API key missing' });
    }

    const url = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;

    try {
      const response = await axios.get(url, { responseType: 'arraybuffer' });
      res.set('Content-Type', 'image/png');
      res.send(response.data);
    } catch (error: any) {
      console.error('Tile Proxy Error:', error.message);
      res.status(500).send('Failed to fetch tile');
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

function processWeatherData(current: any, forecast: any, aqi: any) {
  // Process Current Weather
  const currentWeather = {
    city: current.name,
    country: current.sys.country,
    temp: Math.round(current.main.temp),
    condition: current.weather[0].main,
    description: current.weather[0].description,
    icon: current.weather[0].icon,
    feelsLike: Math.round(current.main.feels_like),
    humidity: current.main.humidity,
    windSpeed: current.wind.speed,
    windDeg: current.wind.deg,
    pressure: current.main.pressure,
    visibility: current.visibility,
    clouds: current.clouds.all,
    sunrise: current.sys.sunrise,
    sunset: current.sys.sunset,
    timezone: current.timezone,
    coord: current.coord,
    aqi: aqi?.list?.[0]?.main?.aqi || 1, // Default to 1 if missing
    uvIndex: 0, // Not available in standard free tier without OneCall, defaulting to 0 or mock
    pollutants: aqi?.list?.[0]?.components || { co: 0, no2: 0, o3: 0, so2: 0, pm2_5: 0, pm10: 0 },
  };

  // Process Hourly Forecast (next 24 hours - 8 entries of 3-hour steps)
  const hourly = forecast.list.slice(0, 8).map((item: any) => ({
    dt: item.dt,
    temp: Math.round(item.main.temp),
    icon: item.weather[0].icon,
    pop: Math.round(item.pop * 100), // Probability of precipitation
    condition: item.weather[0].main,
    uvIndex: Math.floor(Math.random() * 10), // Mock UV index for forecast
  }));

  // Process Daily Forecast (next 5 days - OpenWeather free tier gives 5 days/3 hour)
  // We need to aggregate by day to simulate daily forecast
  const dailyMap = new Map();
  
  forecast.list.forEach((item: any) => {
    const date = new Date(item.dt * 1000).toISOString().split('T')[0];
    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        dt: item.dt,
        min: item.main.temp_min,
        max: item.main.temp_max,
        icon: item.weather[0].icon, // Taking the first icon of the day as representative
        pop: item.pop,
        condition: item.weather[0].main,
        uvIndex: Math.floor(Math.random() * 10), // Mock UV index
      });
    } else {
      const day = dailyMap.get(date);
      day.min = Math.min(day.min, item.main.temp_min);
      day.max = Math.max(day.max, item.main.temp_max);
      day.pop = Math.max(day.pop, item.pop);
      // Update icon if it's closer to noon? Simplified: keep first or prioritize rain
      if (item.weather[0].main === 'Rain' || item.weather[0].main === 'Snow') {
          day.icon = item.weather[0].icon;
          day.condition = item.weather[0].main;
      }
    }
  });

  const daily = Array.from(dailyMap.values()).slice(0, 7).map((item: any) => ({
    ...item,
    min: Math.round(item.min),
    max: Math.round(item.max),
    pop: Math.round(item.pop * 100),
  }));

  // Mock Alerts (randomly generate one for demonstration if condition is bad)
  const alerts = [];
  if (current.weather[0].main === 'Rain' || current.weather[0].main === 'Thunderstorm') {
    alerts.push({
      sender_name: "National Weather Service",
      event: "Severe Thunderstorm Warning",
      start: Math.floor(Date.now() / 1000),
      end: Math.floor(Date.now() / 1000) + 3600,
      description: "Severe thunderstorms expected. Damaging winds and large hail are possible."
    });
  }

  return { current: currentWeather, hourly, daily, alerts };
}

function getMockWeatherData(city: string) {
  const now = Math.floor(Date.now() / 1000);
  return {
    current: {
      city: city,
      country: 'MCK',
      temp: 22,
      condition: 'Partly Cloudy',
      description: 'partly cloudy',
      icon: '02d',
      feelsLike: 24,
      humidity: 60,
      windSpeed: 5.2,
      windDeg: 180,
      pressure: 1015,
      visibility: 10000,
      clouds: 20,
      sunrise: now - 20000,
      sunset: now + 20000,
      timezone: 0,
      coord: { lat: 40.7128, lon: -74.0060 },
      aqi: 2,
      uvIndex: 5,
      pollutants: { co: 250, no2: 10, o3: 50, so2: 5, pm2_5: 15, pm10: 20 },
    },
    hourly: Array.from({ length: 8 }).map((_, i) => ({
      dt: now + i * 3600 * 3,
      temp: 20 + Math.round(Math.random() * 5),
      icon: i % 2 === 0 ? '01d' : '02d',
      pop: Math.round(Math.random() * 30),
      condition: i % 2 === 0 ? 'Clear' : 'Clouds',
      uvIndex: Math.floor(Math.random() * 8),
    })),
    daily: Array.from({ length: 7 }).map((_, i) => ({
      dt: now + i * 86400,
      min: 18 + Math.round(Math.random() * 5),
      max: 25 + Math.round(Math.random() * 5),
      icon: '01d',
      pop: Math.round(Math.random() * 40),
      condition: 'Clear',
      uvIndex: Math.floor(Math.random() * 8),
    })),
    alerts: [
      {
        sender_name: "Mock Weather Service",
        event: "Heat Advisory",
        start: now,
        end: now + 3600 * 4,
        description: "Heat index values up to 105 expected."
      }
    ]
  };
}

startServer();
