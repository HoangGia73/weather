import type { Units } from '../types/weather'

interface UnitToggleProps {
  value: Units
  onChange: (next: Units) => void
}

const options: Array<{ label: string; value: Units }> = [
  { label: '\u00B0C', value: 'metric' },
  { label: '\u00B0F', value: 'imperial' },
]

const UnitToggle = ({ value, onChange }: UnitToggleProps) => {
  return (
    <div className="inline-flex rounded-full border border-slate-200 bg-white/80 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              isActive
                ? 'bg-gradient-sky text-white shadow'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default UnitToggle
