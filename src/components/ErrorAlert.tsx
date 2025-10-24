interface ErrorAlertProps {
  message: string
  onDismiss?: () => void
}

const ErrorAlert = ({ message, onDismiss }: ErrorAlertProps) => {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700 shadow-sm dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
      <svg
        aria-hidden="true"
        className="mt-0.5 h-5 w-5 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 9v4m0 4h.01M10 3h4l7 12-7 6h-4l-7-6 7-12Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex-1">
        <p className="font-medium">Đã xảy ra sự cố</p>
        <p className="mt-1 text-red-600/80 dark:text-red-200/90">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="rounded-full bg-red-100/70 p-1 text-red-500 transition hover:bg-red-200/80 dark:bg-red-500/20 dark:text-red-100"
          onClick={onDismiss}
          aria-label="Đóng thông báo lỗi"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="m16 8-8 8M8 8l8 8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default ErrorAlert
