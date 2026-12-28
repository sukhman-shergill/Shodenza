"use client";

import { Button } from "@/components/ui/button";
import { queryKeys, useWeather, weatherCodeToEmoji } from "@/lib/hooks";
import { useQueryClient } from "@tanstack/react-query";
import {
  Cloud,
  Droplets,
  Loader2,
  RefreshCw,
  Thermometer,
  Wind,
} from "lucide-react";
import { motion } from "motion/react";

// Amreli, Gujarat — default farmer location
const DEFAULT_LAT = 23.0225;
const DEFAULT_LNG = 72.5714;
const LOCATION_NAME = "Amreli, Gujarat";

function generateFarmingAdvice(
  temp: number,
  humidity: number,
  precipChance: number,
): string {
  const tips: string[] = [];
  if (temp > 35)
    tips.push(
      "High temperature alert — ensure adequate irrigation for herb crops.",
    );
  if (temp < 15)
    tips.push("Cool weather — protect frost-sensitive herbs like Ashwagandha.");
  if (humidity > 80)
    tips.push(
      "High humidity — risk of fungal diseases. Monitor Tulsi and Brahmi closely.",
    );
  if (precipChance > 60)
    tips.push(
      "Rain expected — postpone harvesting to avoid moisture damage during drying.",
    );
  if (precipChance < 20 && temp >= 25 && temp <= 32)
    tips.push(
      "Excellent conditions for drying herbs. Consider harvesting today.",
    );
  if (tips.length === 0)
    tips.push(
      "Conditions are normal. Continue regular monitoring of your herb plots.",
    );
  return tips.join(" ");
}

export default function WeatherPage() {
  const {
    data: weather,
    isLoading,
    error,
    isFetching,
  } = useWeather(DEFAULT_LAT, DEFAULT_LNG);
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.weather.current(DEFAULT_LAT, DEFAULT_LNG),
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 size={40} className="animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">
            Fetching live weather from Open-Meteo...
          </p>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
        <div className="glass-card p-8 text-center">
          <Cloud size={48} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">Weather Unavailable</h2>
          <p className="text-muted-foreground mb-4">
            Could not fetch weather data. Please check your internet connection.
          </p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw size={16} className="mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const tomorrowPrecip = weather.daily[1]?.precipitationProbability || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Cloud className="text-blue-500" />
            Weather Insights
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isFetching}
            className="rounded-full"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </Button>
        </div>
        <p className="text-muted-foreground mb-1">
          Live conditions at {LOCATION_NAME}
        </p>
        <p className="text-xs text-primary mb-8">
          Powered by Open-Meteo API (real data)
        </p>

        {/* Current Weather */}
        <div className="bento-card mb-6 bg-linear-to-br from-blue-500 to-blue-700 text-white border-0">
          <div className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-6xl font-black">
                  {weather.current.temperature}°C
                </p>
                <p className="text-blue-100 text-lg mt-1">
                  {weather.current.condition}
                </p>
              </div>
              <span className="text-6xl opacity-80">
                {weatherCodeToEmoji(weather.current.weatherCode)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="flex items-center gap-2">
                <Droplets size={16} className="text-blue-200" />
                <span className="text-sm">
                  Humidity: {weather.current.humidity}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Wind size={16} className="text-blue-200" />
                <span className="text-sm">
                  Wind: {weather.current.windSpeed} km/h
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Thermometer size={16} className="text-blue-200" />
                <span className="text-sm">
                  Feels like {weather.current.temperature}°C
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-xl font-bold">5-Day Forecast</h3>
          </div>
          <div className="px-6 pb-6">
            <div className="grid grid-cols-5 gap-3">
              {weather.daily.map((day, i) => (
                <motion.div
                  key={day.date}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                >
                  <p className="font-medium text-sm mb-2">{day.day}</p>
                  <p className="text-2xl mb-2">{day.condition.split(" ")[0]}</p>
                  <p className="text-sm font-bold">
                    {day.maxTemp}° /{" "}
                    <span className="text-muted-foreground">
                      {day.minTemp}°
                    </span>
                  </p>
                  <p className="text-xs text-blue-500 mt-1">
                    {day.precipitationProbability > 0
                      ? `💧 ${day.precipitationProbability}%`
                      : "—"}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Advice */}
        <div className="glass-card border-gold-500/30 bg-gold-50/50 dark:bg-gold-900/10">
          <div className="p-6 flex items-start gap-3">
            <span className="text-2xl">🌾</span>
            <div>
              <h3 className="font-bold text-sm mb-1">AI Farming Advice</h3>
              <p className="text-sm text-muted-foreground">
                {generateFarmingAdvice(
                  weather.current.temperature,
                  weather.current.humidity,
                  tomorrowPrecip,
                )}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
