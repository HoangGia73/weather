export type Units = 'metric' | 'imperial'

export interface Coordinates {
  lat: number
  lon: number
}

export interface WeatherCondition {
  main: string
  description: string
  icon: string
}

export interface CurrentWeather {
  city: string
  country: string
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  condition: WeatherCondition
  sunrise: number
  sunset: number
  timezone: number
  timestamp: number
  coordinates: Coordinates
}

export interface DailyForecast {
  date: string
  minTemp: number
  maxTemp: number
  icon: string
  description: string
  humidity: number
  windSpeed: number
}

export interface HourlyForecast {
  timestamp: number
  temperature: number
  feelsLike: number
  icon: string
  description: string
}

export interface WeatherBundle {
  current: CurrentWeather
  forecast: DailyForecast[]
  hourly: HourlyForecast[]
  units: Units
}

export interface WeatherError {
  message: string
  code?: string | number
}

export interface CitySuggestion {
  name: string
  country: string
  state?: string
  lat: number
  lon: number
}
