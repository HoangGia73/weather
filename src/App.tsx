import { useMemo, useState } from 'react'
import SearchBar from './components/SearchBar'
import WeatherCard from './components/WeatherCard'
import ForecastList from './components/ForecastList'
import UnitToggle from './components/UnitToggle'
import ThemeToggle from './components/ThemeToggle'
import ErrorAlert from './components/ErrorAlert'
import LoadingState from './components/LoadingState'
import EmptyState from './components/EmptyState'
import TemperatureChart from './components/TemperatureChart'
import { useWeather } from './hooks/useWeather'
import { useCitySuggestions } from './hooks/useCitySuggestions'
import { summariseForecast } from './utils/weather'
import type { Units } from './types/weather'
import type { CitySuggestion } from './types/weather'

const backgroundByCondition: Record<string, string> = {
  clear: 'from-sky-200/80 via-sky-100/60 to-white/40 dark:from-indigo-900/40 dark:via-slate-900/30 dark:to-slate-900/70',
  clouds:
    'from-slate-200/80 via-slate-100/60 to-white/40 dark:from-slate-800/40 dark:via-slate-900/50 dark:to-slate-900/80',
  rain: 'from-blue-200/60 via-slate-200/60 to-white/40 dark:from-slate-800/50 dark:via-slate-900/50 dark:to-slate-900/80',
  drizzle:
    'from-blue-100/60 via-sky-100/50 to-white/40 dark:from-slate-800/40 dark:via-slate-900/40 dark:to-slate-900/80',
  thunderstorm:
    'from-indigo-200/60 via-blue-200/60 to-white/40 dark:from-slate-900/50 dark:via-indigo-900/40 dark:to-slate-900/80',
  snow: 'from-sky-100/70 via-white/80 to-white/60 dark:from-slate-800/40 dark:via-slate-900/40 dark:to-slate-900/70',
  mist: 'from-slate-100/70 via-slate-100/50 to-white/40 dark:from-slate-800/40 dark:via-slate-900/30 dark:to-slate-900/70',
}

const App = () => {
  const [query, setQuery] = useState('')
  const [geoError, setGeoError] = useState<string | null>(null)
  const [isLocating, setIsLocating] = useState(false)
  const { weather, isLoading, error, units, searchByCity, searchByCoordinates, setUnits, clearError } =
    useWeather()
  const {
    suggestions,
    isLoading: isSuggesting,
    error: suggestionError,
    fetchSuggestions,
    clearSuggestions,
  } = useCitySuggestions()

  const summary = useMemo(() => (weather ? summariseForecast(weather.forecast) : null), [weather])
  const forecastData = summary?.upcoming?.length
    ? summary.upcoming
    : weather?.forecast ?? []

  const toneClass = useMemo(() => {
    if (!weather) {
      return 'from-primary-100/70 via-white/80 to-white/60 dark:from-slate-900/70 dark:via-slate-900/60 dark:to-slate-900/80'
    }
    const condition = weather.current.condition.main.toLowerCase()
    return backgroundByCondition[condition] ?? backgroundByCondition.clear
  }, [weather])

  const handleSearch = async (city: string) => {
    setGeoError(null)
    clearSuggestions()
    await searchByCity(city)
  }

  const handleQueryChange = (value: string) => {
    setQuery(value)
    if (value.trim().length >= 2) {
      fetchSuggestions(value)
    } else {
      clearSuggestions()
    }
  }

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Trình duyệt của bạn không hỗ trợ định vị.')
      return
    }

    setIsLocating(true)
    setGeoError(null)
    clearError()
    clearSuggestions()

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await searchByCoordinates({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
        setIsLocating(false)
      },
      (geoErr) => {
        setGeoError(geoErr.message || 'Không thể lấy vị trí của bạn.')
        setIsLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
    )
  }

  const handleUnitsChange = async (next: Units) => {
    await setUnits(next)
  }

  const handleSuggestionSelect = async (suggestion: CitySuggestion) => {
    const label = [suggestion.name, suggestion.state, suggestion.country].filter(Boolean).join(', ')
    setQuery(label)
    clearSuggestions()
    setGeoError(null)
    await searchByCoordinates({ lat: suggestion.lat, lon: suggestion.lon })
  }

  const dismissErrors = () => {
    clearError()
    setGeoError(null)
  }

  return (
    <main className="min-h-screen bg-transparent px-4 py-10 text-slate-900 transition-colors dark:text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-3xl bg-white/50 p-6 shadow-soft-lg ring-1 ring-white/40 backdrop-blur dark:bg-slate-900/60 dark:ring-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-primary-500 dark:text-primary-300">
              Aurora Weather
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Dự báo chính xác cho từng ngày
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
              Cập nhật thời tiết từ OpenWeatherMap. Tìm kiếm bất kỳ thành phố nào hoặc dùng vị trí
              hiện tại để xem dự báo 4 ngày tới.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <UnitToggle value={units} onChange={handleUnitsChange} />
            <ThemeToggle />
          </div>
        </header>

        <SearchBar
          value={query}
          onChange={handleQueryChange}
          onSearch={handleSearch}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLoading={isLoading || isLocating}
          suggestions={suggestions}
          isSuggesting={isSuggesting}
          suggestionError={suggestionError}
          onSuggestionSelect={handleSuggestionSelect}
          onSuggestionsClear={clearSuggestions}
        />

        {(error || geoError) && (
          <ErrorAlert message={error?.message ?? geoError ?? ''} onDismiss={dismissErrors} />
        )}

        {isLoading && !weather ? (
          <LoadingState />
        ) : (
          <div
            className={`grid gap-6 rounded-[32px] bg-gradient-to-br p-6 shadow-soft-lg ring-1 ring-white/40 backdrop-blur dark:ring-white/10 sm:p-8 ${toneClass}`}
          >
            {isLoading && weather && (
              <div className="rounded-3xl border border-primary-100/60 bg-white/60 p-4 text-sm text-primary-700 shadow-sm dark:border-primary-400/40 dark:bg-primary-400/10 dark:text-primary-200">
                Đang cập nhật dự báo...
              </div>
            )}

          {weather ? (
            <>
              <WeatherCard weather={weather.current} units={units} />
              
              {weather.hourly?.length ? (
                <TemperatureChart data={weather.hourly} units={units} />
              ) : null}
              <ForecastList forecast={forecastData} units={units} />
            </>
          ) : (
            <EmptyState />
          )}
          </div>
        )}
      </div>
    </main>
  )
}

export default App
