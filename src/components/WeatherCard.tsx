import type { CurrentWeather, Units } from '../types/weather'
import {
  formatHumidity,
  formatTemperature,
  formatWindSpeed,
  getWeatherIconUrl,
} from '../utils/weather'
import { useLiveLocalDateTime } from '../hooks/useLiveLocalDateTime'

interface WeatherCardProps {
  weather: CurrentWeather
  units: Units
}

const WeatherCard = ({ weather, units }: WeatherCardProps) => {
  const { date, time, weekday } = useLiveLocalDateTime(weather.timezone)
  const weekdayLabel = weekday.charAt(0).toUpperCase() + weekday.slice(1)

  // Determine local day/night for the searched city
  const localMs = (weather.timestamp + weather.timezone) * 1000
  const localHour = new Date(localMs).getUTCHours()
  const isNight = localHour < 6 || localHour >= 18

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/80 via-white/70 to-white/50 p-6 text-slate-900 shadow-soft-lg ring-1 ring-white/40 backdrop-blur dark:from-slate-900/80 dark:via-slate-900/70 dark:to-slate-900/40 dark:text-slate-100 dark:ring-white/10">
      {/* Day/Night icon in the corner */}
      <div className="pointer-events-none absolute right-4 top-4 h-10 w-10 rounded-full bg-white/70 p-2 shadow-sm ring-1 ring-white/40 dark:bg-slate-900/60 dark:ring-white/10">
        {isNight ? (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full text-slate-500 dark:text-slate-200" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-full w-full text-yellow-500 dark:text-yellow-300" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
            {weather.city}, {weather.country}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {weekdayLabel}, {date} - {time}
          </p>
          <h2 className="text-5xl font-semibold tracking-tight">
            {formatTemperature(weather.temperature, units)}
          </h2>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">
            {weather.condition.description}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Cam giac nhu {formatTemperature(weather.feelsLike, units)}
          </p>
        </div>
        <img
          src={getWeatherIconUrl(weather.condition.icon)}
          alt={weather.condition.description}
          className="h-28 w-28 flex-shrink-0 drop-shadow-lg"
        />
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/60 p-4 shadow-sm backdrop-blur dark:bg-slate-900/60">
          <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M7 12a5 5 0 0 0 10 0 5 5 0 0 0-10 0Z" />
              <path d="M12 2v10" strokeLinecap="round" />
            </svg>
            Do am
          </dt>
          <dd className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
            {formatHumidity(weather.humidity)}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/60 p-4 shadow-sm backdrop-blur dark:bg-slate-900/60">
          <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M21 4H3" strokeLinecap="round" />
              <path d="M17 8H7" strokeLinecap="round" />
              <path d="M19 12H5" strokeLinecap="round" />
              <path d="M17 16H7" strokeLinecap="round" />
              <path d="M21 20H3" strokeLinecap="round" />
            </svg>
            Gio
          </dt>
          <dd className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
            {formatWindSpeed(weather.windSpeed, units)}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/60 p-4 shadow-sm backdrop-blur dark:bg-slate-900/60">
          <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Toa do
          </dt>
          <dd className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
            {`${weather.coordinates.lat.toFixed(2)}\u00B0`}, {`${weather.coordinates.lon.toFixed(2)}\u00B0`}
          </dd>
        </div>
      </dl>
    </section>
  )
}

export default WeatherCard

