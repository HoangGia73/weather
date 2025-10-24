import type { DailyForecast, Units } from '../types/weather'

const unitSymbols: Record<Units, string> = {
  metric: '\u00B0C',
  imperial: '\u00B0F',
}

export const formatTemperature = (value: number, units: Units, digits = 0) => {
  return `${value.toFixed(digits)}${unitSymbols[units]}`
}

export const formatWindSpeed = (value: number, units: Units) => {
  const speed = units === 'imperial' ? value : value * 3.6
  const unitLabel = units === 'imperial' ? 'mph' : 'km/h'
  return `${speed.toFixed(1)} ${unitLabel}`
}

export const formatHumidity = (value: number) => `${value}%`

export const getWeatherIconUrl = (icon: string) =>
  `https://openweathermap.org/img/wn/${icon}@2x.png`

export const formatLocalDateTime = (
  timestampMs: number,
  timezone: number,
  locale = 'vi-VN'
) => {
  const localMs = timestampMs + timezone * 1000
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  const timeFormatter = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const weekdayFormatter = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'long',
  })

  return {
    date: dateFormatter.format(localMs),
    time: timeFormatter.format(localMs),
    weekday: weekdayFormatter.format(localMs),
  }
}

export const getDayName = (date: string, options?: Intl.DateTimeFormatOptions) => {
  const dt = new Date(date)
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    ...options,
  })
}

export const summariseForecast = (forecast: DailyForecast[]) => {
  if (!forecast.length) return null

  const upcoming = forecast.slice(0, Math.min(4, forecast.length))
  const today = upcoming[0] ?? forecast[0]

  return { today, upcoming }
}



