import axios from 'axios';
import { WeatherData } from '../types';

export const fetchWeather = async (city?: string, lat?: number, lon?: number): Promise<WeatherData> => {
  const params: any = {};
  if (city) params.city = city;
  if (lat && lon) {
    params.lat = lat;
    params.lon = lon;
  }

  const response = await axios.get('/api/weather', { params });
  return response.data;
};
