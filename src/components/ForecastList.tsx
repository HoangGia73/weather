import type { DailyForecast, Units } from '../types/weather'
import { formatTemperature, getDayName, getWeatherIconUrl } from '../utils/weather'

interface ForecastListProps {
  forecast: DailyForecast[]
  units: Units
}

const ForecastList = ({ forecast, units }: ForecastListProps) => {
  if (!forecast.length) {
    return null
  }

  return (
    <section className="rounded-3xl bg-white/70 p-6 shadow-soft-lg ring-1 ring-white/40 backdrop-blur dark:bg-slate-900/70 dark:text-slate-100 dark:ring-white/10">
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100">
        Dự báo 4 ngày tới
      </h3>
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
        {forecast.map((day) => (
          <li
            key={day.date}
            className="flex flex-col items-center rounded-2xl border border-transparent bg-white/70 p-4 text-center shadow-sm transition hover:border-primary-200 hover:shadow-md dark:bg-slate-900/70 dark:hover:border-primary-400"
          >
            <span className="text-sm font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {getDayName(day.date)}
            </span>
            <img
              src={getWeatherIconUrl(day.icon)}
              alt={day.description}
              className="mt-2 h-16 w-16"
            />
            <span className="mt-2 text-base text-slate-500 dark:text-slate-300">
              {day.description}
            </span>
            <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
              <span className="text-slate-900 dark:text-white">
                {formatTemperature(day.maxTemp, units, 0)}
              </span>
              <span className="text-slate-400 dark:text-slate-500">/</span>
              <span className="text-slate-500 dark:text-slate-300">
                {formatTemperature(day.minTemp, units, 0)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ForecastList
