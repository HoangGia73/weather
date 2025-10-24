import { useEffect, useState } from 'react'
import { formatLocalDateTime } from '../utils/weather'

export interface LocalDateTime {
  date: string
  time: string
  weekday: string
}

export const useLiveLocalDateTime = (
  timezone: number,
  locale: string = 'vi-VN'
): LocalDateTime => {
  const [value, setValue] = useState<LocalDateTime>(() =>
    formatLocalDateTime(Date.now(), timezone, locale)
  )

  useEffect(() => {
    const tick = () => setValue(formatLocalDateTime(Date.now(), timezone, locale))
    const id = window.setInterval(tick, 1000)
    tick()
    return () => {
      window.clearInterval(id)
    }
  }, [timezone, locale])

  return value
}
