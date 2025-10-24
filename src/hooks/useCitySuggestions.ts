import { useCallback, useEffect, useRef, useState } from 'react'
import { searchCitySuggestions } from '../services/weather'
import type { CitySuggestion } from '../types/weather'

const DEBOUNCE_MS = 300

export interface UseCitySuggestionsReturn {
  suggestions: CitySuggestion[]
  isLoading: boolean
  error: string | null
  fetchSuggestions: (query: string) => void
  clearSuggestions: () => void
}

export const useCitySuggestions = (): UseCitySuggestionsReturn => {
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const clearSuggestions = useCallback(() => {
    setSuggestions([])
  }, [])

  const requestSuggestions = useCallback(
    async (query: string) => {
      const trimmed = query.trim()
      if (!trimmed) {
        clearSuggestions()
        setIsLoading(false)
        return
      }

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setIsLoading(true)
      setError(null)

      try {
        const results = await searchCitySuggestions(trimmed, 5, controller.signal)
        setSuggestions(results)
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return
        setError('Tạm thời không thể tải gợi ý thành phố.')
      } finally {
        setIsLoading(false)
      }
    },
    [clearSuggestions]
  )

  const fetchSuggestions = useCallback(
    (query: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(() => requestSuggestions(query), DEBOUNCE_MS)
    },
    [requestSuggestions]
  )

  useEffect(
    () => () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      abortRef.current?.abort()
    },
    []
  )

  return {
    suggestions,
    isLoading,
    error,
    fetchSuggestions,
    clearSuggestions,
  }
}
