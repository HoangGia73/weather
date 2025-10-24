import { useCallback, useState } from 'react'
import type {
  Coordinates,
  Units,
  WeatherBundle,
  WeatherError,
} from '../types/weather'
import { getWeatherByCity, getWeatherByCoordinates } from '../services/weather'

type RequestSource =
  | { kind: 'city'; value: string }
  | { kind: 'coordinates'; value: Coordinates }

export interface UseWeatherState {
  weather: WeatherBundle | null
  isLoading: boolean
  error: WeatherError | null
  units: Units
  searchByCity: (city: string) => Promise<void>
  searchByCoordinates: (coordinates: Coordinates) => Promise<void>
  setUnits: (units: Units) => Promise<void>
  clearError: () => void
}

export const useWeather = (initialUnits: Units = 'metric'): UseWeatherState => {
  const [weather, setWeather] = useState<WeatherBundle | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<WeatherError | null>(null)
  const [units, setUnitsState] = useState<Units>(initialUnits)
  const [lastRequest, setLastRequest] = useState<RequestSource | null>(null)

  const handleError = useCallback((err: unknown) => {
    const fallback: WeatherError = {
      message: 'Có lỗi xảy ra. Vui lòng thử lại.',
    }

    if (typeof err === 'object' && err && 'message' in err) {
      setError({ message: String((err as any).message), code: (err as any).code })
    } else {
      setError(fallback)
    }
  }, [])

  const executeRequest = useCallback(
    async (request: RequestSource, nextUnits: Units) => {
      setIsLoading(true)
      setError(null)

      try {
        const result =
          request.kind === 'city'
            ? await getWeatherByCity(request.value, nextUnits)
            : await getWeatherByCoordinates(request.value, nextUnits)
        setWeather(result)
        setUnitsState(nextUnits)
        setLastRequest(request)
      } catch (err) {
        handleError(err)
      } finally {
        setIsLoading(false)
      }
    },
    [handleError]
  )

  const searchByCity = useCallback(
    async (city: string) => {
      const trimmed = city.trim()
      if (!trimmed) return
      await executeRequest({ kind: 'city', value: trimmed }, units)
    },
    [executeRequest, units]
  )

  const searchByCoordinates = useCallback(
    async (coordinates: Coordinates) => {
      await executeRequest({ kind: 'coordinates', value: coordinates }, units)
    },
    [executeRequest, units]
  )

  const changeUnits = useCallback(
    async (nextUnits: Units) => {
      if (nextUnits === units) return
      if (!lastRequest) {
        setUnitsState(nextUnits)
        return
      }
      await executeRequest(lastRequest, nextUnits)
    },
    [executeRequest, lastRequest, units]
  )

  const clearError = () => setError(null)

  return {
    weather,
    isLoading,
    error,
    units,
    searchByCity,
    searchByCoordinates,
    setUnits: changeUnits,
    clearError,
  }
}
