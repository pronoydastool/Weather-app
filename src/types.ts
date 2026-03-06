export interface WeatherData {
  current: {
    city: string;
    country: string;
    temp: number;
    condition: string;
    description: string;
    icon: string;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    windDeg: number;
    pressure: number;
    visibility: number;
    clouds: number;
    sunrise: number;
    sunset: number;
    timezone: number;
    coord: {
      lat: number;
      lon: number;
    };
    aqi: number; // 1-5
    uvIndex: number;
    pollutants: {
      co: number;
      no2: number;
      o3: number;
      so2: number;
      pm2_5: number;
      pm10: number;
    };
  };
  hourly: {
    dt: number;
    temp: number;
    icon: string;
    pop: number;
    condition: string;
    uvIndex: number;
  }[];
  daily: {
    dt: number;
    min: number;
    max: number;
    icon: string;
    pop: number;
    condition: string;
    uvIndex: number;
  }[];
  alerts: {
    sender_name: string;
    event: string;
    start: number;
    end: number;
    description: string;
  }[];
}
