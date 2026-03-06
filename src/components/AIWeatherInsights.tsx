import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { WeatherData } from '../types';
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';

interface AIWeatherInsightsProps {
  weather: WeatherData;
}

export const AIWeatherInsights: React.FC<AIWeatherInsightsProps> = ({ weather }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchRef = useRef<{ city: string; dt: number } | null>(null);

  useEffect(() => {
    const generateInsight = async () => {
      // Prevent duplicate calls for the same data
      if (
        lastFetchRef.current &&
        lastFetchRef.current.city === weather.current.city &&
        lastFetchRef.current.dt === weather.hourly[0].dt
      ) {
        return;
      }

      // Check cache first
      const cacheKey = `weather-insight-${weather.current.city}-${weather.hourly[0].dt}`;
      const cachedInsight = sessionStorage.getItem(cacheKey);
      
      if (cachedInsight) {
        setInsight(cachedInsight);
        lastFetchRef.current = { city: weather.current.city, dt: weather.hourly[0].dt };
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY || ''; 
      
      if (!apiKey) {
        console.warn("Gemini API Key missing");
        setError("API configuration missing.");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const ai = new GoogleGenAI({ apiKey });
        
        const prompt = `
          Analyze the following weather data for ${weather.current.city}:
          Current Temp: ${weather.current.temp}°C, Condition: ${weather.current.condition} (${weather.current.description})
          Feels Like: ${weather.current.feelsLike}°C
          Humidity: ${weather.current.humidity}%
          Wind Speed: ${weather.current.windSpeed} m/s
          Wind Direction: ${weather.current.windDeg}°
          UV Index: ${weather.current.uvIndex}
          Visibility: ${weather.current.visibility} meters
          Pressure: ${weather.current.pressure} hPa
          Air Quality Index: ${weather.current.aqi}

          Forecast:
          ${weather.daily.slice(0, 3).map(d => `- ${new Date(d.dt * 1000).toLocaleDateString()}: Min ${d.min}°C, Max ${d.max}°C, ${d.condition}`).join('\n')}

          Provide a concise, helpful summary for a user. Include:
          1. A quick summary of the current weather.
          2. Specific advice based on wind, humidity, and UV (e.g., "High humidity might make it feel warmer", "Strong winds, secure loose items").
          3. Clothing recommendations.
          4. Any health or activity warnings (e.g., "Air quality is poor, avoid outdoor exercise").
          Keep it friendly and under 150 words. Use Markdown for formatting (bolding key points).
        `;

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
        });

        const text = response.text || "No insight generated.";
        setInsight(text);
        
        // Save to cache
        sessionStorage.setItem(cacheKey, text);
        lastFetchRef.current = { city: weather.current.city, dt: weather.hourly[0].dt };

      } catch (err: any) {
        console.error("Error generating AI insight:", err);
        if (err.message?.includes('429') || err.status === 429 || err.message?.includes('quota')) {
             setError("AI insights temporarily unavailable due to high traffic.");
        } else {
             setError("Failed to generate insights.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (weather) {
        generateInsight();
    }
  }, [weather.current.city, weather.hourly[0].dt, weather.current.temp]); // Depend on specific values, not the object

  if (error) {
      return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/10 backdrop-blur-xl border border-red-500/20 rounded-[2rem] p-6 shadow-lg relative overflow-hidden"
        >
            <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h3 className="text-lg font-medium text-red-200">AI Insights Unavailable</h3>
            </div>
            <p className="text-sm text-red-200/70">{error}</p>
        </motion.div>
      );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-xl border border-indigo-500/20 rounded-[2rem] p-6 shadow-lg relative overflow-hidden h-full"
    >
      <div className="absolute -top-10 -right-10 p-10 bg-purple-500/20 rounded-full blur-3xl"></div>
      
      <div className="flex items-center gap-2 mb-4 relative z-10">
        <Sparkles className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-medium text-white/90">AI Weather Insights</h3>
      </div>

      <div className="relative z-10 min-h-[100px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full py-4 space-y-3">
            <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
            <span className="text-xs text-purple-300/70">Analyzing weather patterns...</span>
          </div>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none text-white/80 leading-relaxed">
            <ReactMarkdown>{insight || ''}</ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
};
