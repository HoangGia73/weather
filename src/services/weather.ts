import type {
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  CitySuggestion,
  Units,
  WeatherBundle,
  WeatherError,
} from '../types/weather'

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5'
const GEO_API_BASE_URL = 'https://api.openweathermap.org/geo/1.0'
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

const assertApiKey = () => {
  if (!API_KEY) {
    throw {
      message: 'Thieu OpenWeather API key. Vui long them VITE_OPENWEATHER_API_KEY vao bien moi truong.',
    } satisfies WeatherError
  }
}

const buildUrl = (
  endpoint: string,
  params: Record<string, string | number>,
  baseUrl = API_BASE_URL
) => {
  const url = new URL(`${baseUrl}/${endpoint}`)
  Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, `${value}`))
  url.searchParams.append('appid', API_KEY!)
  return url.toString()
}

const fetchJson = async <T>(
  endpoint: string,
  params: Record<string, string | number>
): Promise<T> => {
  assertApiKey()

  const response = await fetch(buildUrl(endpoint, params))
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    const message =
      errorBody?.message ||
      (response.status === 404
        ? 'Khong tim thay thanh pho. Vui long thu lai.'
        : 'Khong the lay du lieu thoi tiet vao luc nay.')

    throw {
      message,
      code: response.status,
    } satisfies WeatherError
  }

  return response.json() as Promise<T>
}

const tidyDescription = (text?: string) => {
  if (!text) return ''
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const normaliseCurrentWeather = (data: any): CurrentWeather => ({
  city: data.name,
  country: data.sys?.country ?? '',
  temperature: data.main?.temp,
  feelsLike: data.main?.feels_like,
  humidity: data.main?.humidity,
  windSpeed: data.wind?.speed,
  condition: {
    main: data.weather?.[0]?.main ?? '',
    description: tidyDescription(data.weather?.[0]?.description),
    icon: data.weather?.[0]?.icon ?? '01d',
  },
  sunrise: data.sys?.sunrise,
  sunset: data.sys?.sunset,
  timezone: data.timezone,
  timestamp: data.dt,
  coordinates: {
    lat: data.coord?.lat ?? 0,
    lon: data.coord?.lon ?? 0,
  },
})

const toDateKey = (timestamp: number, timezone: number) => {
  const adjusted = new Date((timestamp + timezone) * 1000)
  return adjusted.toISOString().split('T')[0]
}

const normaliseForecast = (data: any): DailyForecast[] => {
  const timezone = data.city?.timezone ?? 0
  const grouped = new Map<
    string,
    {
      minTemp: number
      maxTemp: number
      humidityValues: number[]
      windValues: number[]
      representative: {
        icon: string
        description: string
        distanceToNoon: number
      }
    }
  >()

  data.list?.forEach((entry: any) => {
    const key = toDateKey(entry.dt, timezone)
    const localDate = new Date((entry.dt + timezone) * 1000)
    const localHour = localDate.getUTCHours()
    const distanceToNoon = Math.abs(localHour - 12)

    if (!grouped.has(key)) {
      grouped.set(key, {
        minTemp: entry.main?.temp_min,
        maxTemp: entry.main?.temp_max,
        humidityValues: [entry.main?.humidity],
        windValues: [entry.wind?.speed],
        representative: {
          icon: entry.weather?.[0]?.icon ?? '01d',
          description: tidyDescription(entry.weather?.[0]?.description),
          distanceToNoon,
        },
      })
      return
    }

    const bucket = grouped.get(key)!
    bucket.minTemp = Math.min(bucket.minTemp, entry.main?.temp_min)
    bucket.maxTemp = Math.max(bucket.maxTemp, entry.main?.temp_max)
    bucket.humidityValues.push(entry.main?.humidity)
    bucket.windValues.push(entry.wind?.speed)

    if (distanceToNoon < bucket.representative.distanceToNoon) {
      bucket.representative = {
        icon: entry.weather?.[0]?.icon ?? '01d',
        description: tidyDescription(entry.weather?.[0]?.description),
        distanceToNoon,
      }
    }
  })

  return Array.from(grouped.entries())
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .slice(0, 4)
    .map(([date, value]) => ({
      date,
      minTemp: value.minTemp,
      maxTemp: value.maxTemp,
      icon: value.representative.icon,
      description: tidyDescription(value.representative.description),
      humidity:
        value.humidityValues.reduce((sum, humidity = 0) => sum + humidity, 0) /
        value.humidityValues.length,
      windSpeed:
        value.windValues.reduce((sum, wind = 0) => sum + wind, 0) / value.windValues.length,
    }))
}

const buildHourlyForecast = (current: any, forecast: any): HourlyForecast[] => {
  const timezoneOffset = current.timezone ?? 0
  const nowUtcMs = (current.dt ?? Date.now() / 1000) * 1000
  const hourMs = 60 * 60 * 1000

  const nowLocalMs = nowUtcMs + timezoneOffset * 1000
  const startLocalDate = new Date(nowLocalMs)
  startLocalDate.setMinutes(0, 0, 0)
  const startLocalMs = startLocalDate.getTime()
  const startUtcMs = startLocalMs - timezoneOffset * 1000

  type Point = {
    dt: number
    temp: number
    feels: number
    icon: string
    description: string
  }

  const timeline: Point[] = [
    {
      dt: nowUtcMs,
      temp: current.main?.temp ?? 0,
      feels: current.main?.feels_like ?? current.main?.temp ?? 0,
      icon: current.weather?.[0]?.icon ?? '01d',
      description: tidyDescription(current.weather?.[0]?.description),
    },
    ...(forecast.list ?? []).map(
      (entry: any): Point => ({
        dt: (entry.dt ?? 0) * 1000,
        temp: entry.main?.temp ?? 0,
        feels: entry.main?.feels_like ?? entry.main?.temp ?? 0,
        icon: entry.weather?.[0]?.icon ?? '01d',
        description: tidyDescription(entry.weather?.[0]?.description),
      })
    ),
  ]
    .filter((point) => Number.isFinite(point.dt))
    .sort((a, b) => a.dt - b.dt)

  if (!timeline.length) return []

  const clampIndex = (value: number, length: number) =>
    Math.min(Math.max(value, 0), Math.max(length - 1, 0))

  const resolvePoint = (target: number) => {
    let lowerIndex = 0
    let upperIndex = timeline.length - 1

    for (let i = 0; i < timeline.length; i++) {
      const point = timeline[i]
      if (point.dt <= target) {
        lowerIndex = i
      }
      if (point.dt >= target) {
        upperIndex = i
        break
      }
    }

    lowerIndex = clampIndex(lowerIndex, timeline.length)
    upperIndex = clampIndex(upperIndex, timeline.length)

    const lower = timeline[lowerIndex]
    const upper = timeline[upperIndex]

    if (upper.dt === lower.dt) {
      return lower
    }

    const ratio = (target - lower.dt) / (upper.dt - lower.dt)

    return {
      dt: target,
      temp: lower.temp + (upper.temp - lower.temp) * ratio,
      feels: lower.feels + (upper.feels - lower.feels) * ratio,
      icon: ratio < 0.5 ? lower.icon : upper.icon,
      description: ratio < 0.5 ? lower.description : upper.description,
    }
  }

  const hoursAhead = 10

  return Array.from({ length: hoursAhead + 1 }, (_, index) => {
    const targetUtcMs = startUtcMs + index * hourMs
    const point = resolvePoint(targetUtcMs)

    return {
      timestamp: targetUtcMs + timezoneOffset * 1000,
      temperature: point.temp,
      feelsLike: point.feels,
      icon: point.icon,
      description: point.description,
    }
  })
}

export const getWeatherByCity = async (
  city: string,
  units: Units = 'metric'
): Promise<WeatherBundle> => {
  const currentRaw = await fetchJson<any>('weather', { q: city, units, lang: 'vi' })
  const current = normaliseCurrentWeather(currentRaw)

  const forecastRaw = await fetchJson<any>('forecast', { q: city, units, lang: 'vi' })

  return {
    current,
    forecast: normaliseForecast(forecastRaw),
    hourly: buildHourlyForecast(currentRaw, forecastRaw),
    units,
  }
}

export const getWeatherByCoordinates = async (
  coordinates: Coordinates,
  units: Units = 'metric'
): Promise<WeatherBundle> => {
  const [currentRaw, forecastRaw] = await Promise.all([
    fetchJson<any>('weather', { lat: coordinates.lat, lon: coordinates.lon, units, lang: 'vi' }),
    fetchJson<any>('forecast', { lat: coordinates.lat, lon: coordinates.lon, units, lang: 'vi' }),
  ])

  return {
    current: normaliseCurrentWeather(currentRaw),
    forecast: normaliseForecast(forecastRaw),
    hourly: buildHourlyForecast(currentRaw, forecastRaw),
    units,
  }
}

export const searchCitySuggestions = async (
  query: string,
  limit = 5,
  signal?: AbortSignal
): Promise<CitySuggestion[]> => {
  const trimmed = query.trim()
  if (!trimmed) return []

  assertApiKey()
  const response = await fetch(
    buildUrl('direct', { q: trimmed, limit }, GEO_API_BASE_URL),
    { signal }
  )

  if (!response.ok) {
    if (response.status === 401) {
      throw {
        message: 'Khong the lay goi y thanh pho. Vui long kiem tra API key va thu lai.',
        code: response.status,
      } satisfies WeatherError
    }
    throw {
      message: 'Tam thoi khong the goi y thanh pho. Vui long thu lai sau.',
      code: response.status,
    } satisfies WeatherError
  }

  const payload = (await response.json()) as Array<{
    name: string
    country: string
    state?: string
    lat: number
    lon: number
  }>

  return payload.map((entry) => ({
    name: entry.name,
    country: entry.country,
    state: entry.state,
    lat: entry.lat,
    lon: entry.lon,
  }))
}





