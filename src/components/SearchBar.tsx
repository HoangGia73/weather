import type { FormEvent } from 'react'
import type { CitySuggestion } from '../types/weather'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSearch: (query: string) => void
  onUseCurrentLocation?: () => void
  isLoading?: boolean
  suggestions?: CitySuggestion[]
  isSuggesting?: boolean
  suggestionError?: string | null
  onSuggestionSelect?: (suggestion: CitySuggestion) => void
  onSuggestionsClear?: () => void
}

const SearchBar = ({
  value,
  onChange,
  onSearch,
  onUseCurrentLocation,
  isLoading = false,
  suggestions = [],
  isSuggesting = false,
  suggestionError = null,
  onSuggestionSelect,
  onSuggestionsClear,
}: SearchBarProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!value.trim()) return
    onSearch(value.trim())
  }

  const handleBlur = () => {
    if (!onSuggestionsClear) return
    window.setTimeout(() => {
      onSuggestionsClear()
    }, 150)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl bg-white/60 p-4 shadow-sm backdrop-blur transition hover:shadow-md dark:bg-slate-900/60"
    >
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              d="m21 21-4.35-4.35m1.6-3.65A6.25 6.25 0 1 1 6 6a6.25 6.25 0 0 1 12.5 0 6.25 6.25 0 0 1-1.6 3.65Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <input
            aria-label="Tìm kiếm thành phố"
            className="w-full rounded-xl border border-transparent bg-slate-100 py-3 pl-11 pr-4 text-base text-slate-900 outline-none transition focus:border-primary-400 focus:bg-white focus:shadow dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
            placeholder="Nhập tên thành phố hoặc khu vực"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={handleBlur}
            disabled={isLoading}
          />
          {isSuggesting && (
            <svg
              className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-primary-500 dark:text-primary-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M21 12a9 9 0 1 1-9-9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {(suggestions.length > 0 || suggestionError) && (
            <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
              <ul className="max-h-64 overflow-y-auto py-2">
                {suggestions.map((suggestion) => {
                  const mainLabel = [suggestion.name, suggestion.state].filter(Boolean).join(', ')
                  return (
                    <li key={`${suggestion.name}-${suggestion.lat}-${suggestion.lon}`}>
                      <button
                        type="button"
                        className="flex w-full items-start justify-between gap-3 px-4 py-2 text-left text-sm text-slate-600 transition hover:bg-primary-50 hover:text-primary-700 dark:text-slate-200 dark:hover:bg-primary-400/10 dark:hover:text-primary-100"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => onSuggestionSelect?.(suggestion)}
                      >
                        <span className="font-medium text-slate-700 dark:text-slate-100">
                          {mainLabel || suggestion.name}
                        </span>
                        <span className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                          {suggestion.country}
                        </span>
                      </button>
                    </li>
                  )
                })}
                {!suggestions.length && suggestionError && (
                  <li className="px-4 py-3 text-sm text-slate-500 dark:text-slate-300">
                    {suggestionError}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-sky px-4 py-3 text-sm font-semibold text-white shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
        >
          {isLoading ? 'Đang tải...' : 'Tìm kiếm'}
        </button>
      </div>
      {onUseCurrentLocation && (
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-primary-200 hover:text-primary-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-primary-400 dark:hover:text-primary-300"
          onClick={onUseCurrentLocation}
          disabled={isLoading}
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M12 2v2m0 16v2m10-10h-2M4 12H2m16.95-4.95-1.4 1.4M6.46 17.54l-1.4 1.4m0-12.88 1.4 1.4m12.88 12.88-1.4-1.4" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
          </svg>
          Sử dụng vị trí hiện tại
        </button>
      )}
    </form>
  )
}

export default SearchBar
